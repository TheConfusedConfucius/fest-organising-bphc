# Architecture

## Overview

Fest Organising BPHC is a unified platform for running a multi-day campus fest: role-based login, auditorium/room/stall booking with conflict detection, a coupon/wallet system with anti-double-spend protection, guest check-in via QR, and an admin dashboard, built on the PERN stack (Postgres, Express, React, Node) as required by the hackathon brief.

## System Diagram

```mermaid
flowchart LR
    subgraph Client
        A[React + Vite frontend]
    end
    subgraph Server
        B[Express API]
        C[Auth middleware<br/>JWT + role checks]
        D[Domain classes<br/>Person hierarchy, Booking, Wallet, etc.]
    end
    E[(PostgreSQL)]

    A -- fetch + JWT --> B
    B --> C
    C --> D
    D --> E
```

The frontend never talks to Postgres directly. Every request goes through Express, which checks the JWT, re-validates the role server-side (never trusting what the frontend hides or shows), and only then touches the database.

## Tech Stack and Reasoning

| Layer | Choice | Why |
|---|---|---|
| Database | PostgreSQL | Native range types and exclusion constraints give real, database-enforced conflict detection for bookings (see below), not available in a document store |
| Backend | Node.js + Express, plain JavaScript | Mandated by the brief (PERN); plain JS over TypeScript was a deliberate call. Node is literally the "N" in PERN, and a build step wasn't worth the added failure surface for a solo, time-boxed build |
| Frontend | React + Vite + Tailwind | Fast dev server, component model suits the many role-specific views needed |
| Auth | JWT + bcrypt | Stateless sessions (no server-side session store to manage); bcrypt's deliberate slowness resists brute-forcing stolen hashes |

## Role / Class Design

The person hierarchy is modelled with real OOP in the application layer, using inheritance, abstract base classes, and polymorphism, while the database itself stays simple: a single `users` table with a `role` enum column plus a `role_profile` JSONB column for role-specific data (tier, capability flags, subtype, etc.). This hybrid avoids the real risk of Postgres table inheritance (fragile constraints/FKs across a type hierarchy) while still getting genuine OOP where it's visible and useful, in the code.

```
Person (abstract)
├── Admin               (subtype: professor | tech_club | su_member)
├── Student
├── FOB                 (capability flags: canViewDashboard, canScanEntry, see below)
│   └── POR             (an FOB instance with flags turned on)
├── Vendor               (stallCategory)
├── Sponsor               (company, pointOfContactId, contribution, adSpots)
├── Visitor (abstract)
│   ├── GoldVisitor
│   ├── SilverVisitor
│   └── BronzeVisitor
└── SpecialGuest (abstract)
    ├── Speaker
    └── Performer
```

**Why capability flags instead of deeper inheritance for POR/gatekeepers:** a POR is an FOB member who can also see the admin dashboard, which is a cross-cutting capability, not a different kind of thing. Modelling it as inheritance would hit the classic diamond problem (FOB and Admin-like access at once). A boolean flag (`canViewDashboard`), checked at the route level, avoids that entirely.

**Why Visitor tiers are subclasses but Admin/FOB/Vendor variants are not:** tiers (Gold/Silver/Bronze) differ in actual behaviour; `getTier()` changes what's encoded in the QR gate pass. Admin's subtypes (professor/tech club/SU member) are identical in permissions and behaviour, differing only in who they are, so that's a plain field, not a class split. Same reasoning kept Vendor and Sponsor as two separate classes rather than one with a flag, once it became clear their data and behaviour (stall booking vs. ad-spot placement, company/point-of-contact data) genuinely diverge.

**Hydration:** a factory function (`hydrateUser`) turns a raw `users` row into the correct class instance based on `role` and `role_profile`, so the rest of the codebase works with real objects (`user.getPermissions()`, `user.getQRGate()`) rather than raw JSON.

## Database Schema

| Table | Purpose | Notable design |
|---|---|---|
| `users` | All people, every role | `role` enum + `role_profile` JSONB (the hybrid approach above) |
| `wallets` | Fest Card balance | `user_id` is the primary key (1:1 with a user); `CHECK (balance >= 0)` |
| `wallet_transactions` | Top-up history | Written in the same DB transaction as the balance update |
| `events` | Fest schedule | `clubs` as a text array; `CHECK (end_time > start_time)` |
| `bookables` | Auditoriums, rooms, stalls, ad-spots | One generic table. A stall and an auditorium are the same kind of thing for booking purposes |
| `bookings` | Reservation requests | `time_range TSTZRANGE` plus an exclusion constraint (see below) |
| `coupon_purchases` | Pending-collection coupon orders | |
| `coupons` | Minted, spendable tokens | UUID primary key, not sequential (see Security note) |
| `coupon_redemptions` | Vendor scans | `UNIQUE` on `coupon_id`, the anti-double-spend guarantee |
| `checkins` | Gate entry log | No uniqueness constraint; re-entry is allowed by design |
| `feedback` | Bug reports / suggestions | |

### The booking exclusion constraint

```sql
EXCLUDE USING gist (bookable_id WITH =, time_range WITH &&) WHERE (status = 'approved')
```

Reads as: for the same resource, no two approved bookings may have overlapping time ranges. Multiple pending requests for the same slot can coexist (so an admin has options), but the moment one is approved, Postgres itself physically rejects any overlapping approval. This is enforced at the database level, not in application code, so it holds even under real concurrent requests.

## Theming

Five campus fests share one codebase. A theme is a JSON file (`frontend/public/themes/*.json`) describing a fest's name, colors, and wallpaper; switching themes rewrites a handful of CSS custom properties on `<html>` at runtime, so every component in the app (sidebar, wallpaper, content panel) reflects the change without a rebuild. The admin-tech theme switcher is gated behind the `manage_all` permission, same as every other sensitive action.

## Known Scope Simplifications

- The gatekeeper capability (`canScanEntry`) is stored per-user but the check-in route currently gates by role (Admin/FOB) rather than that specific flag, since the JWT only encodes `{id, role}`.
- Admin account creation for Vendor/Sponsor/Special Guest roles isn't self-service or approval-queued; those are seeded/manually created, a deliberate choice since those roles need real-world coordination (a stall contract, a sponsor agreement) that a form can't verify.
- No real-time push; dashboards refresh on navigation/action, not via websockets.
