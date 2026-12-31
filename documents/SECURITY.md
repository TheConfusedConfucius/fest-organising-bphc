# Security and Failure Note

## Authentication and Authorization

- Passwords are hashed with **bcrypt**, deliberately slow to resist brute-forcing stolen hashes.
- Sessions are **JWTs** (8-hour expiry), verified on every protected request.
- **Every permission check is re-enforced server-side.** The frontend hides buttons/menu items a role can't use (e.g. a Visitor never sees a "Bookings" tab), but this is UX only; it provides zero actual security on its own. Every sensitive route independently checks `req.user.role` / permissions regardless of what the frontend chose to show, so bypassing the UI entirely (calling the API directly with a tool like `curl` or Postman) is rejected identically. This was verified directly during development: a Visitor calling `POST /bookings` via the API is rejected with a 403 even with no frontend involved at all.
- **New Student/Visitor accounts require admin approval** before they can log in (`account_status: pending to approved/rejected`), preventing anonymous self-registration from granting an immediately-usable account. Rejected requests are kept (not deleted) for an audit trail.
- The admin panel is served from a deliberately non-obvious route name rather than `/admin`, as a minor defense-in-depth measure against naive automated scanning (tools like Gobuster that brute-force common path names). This is explicitly not relied on as a real control; the actual protection is the server-side role check above, which holds regardless of whether the route name is guessed.
- **Rate limiting** is applied globally (300 requests per 15 min per IP) and more tightly on `/login` and `/register` specifically (10 per 15 min), to blunt brute-force credential guessing and signup-flooding without throttling normal usage.

## Concurrency Correctness

Two places in this system have genuine race-condition risk if two requests land at the same instant, and both are solved at the database layer, not in application code (which can't make atomicity guarantees on its own):

- **Double-booking:** a Postgres exclusion constraint on `bookings` (`EXCLUDE USING gist (bookable_id WITH =, time_range WITH &&) WHERE (status = 'approved')`) makes it physically impossible for two overlapping approved bookings to exist for the same resource. Verified directly: two overlapping approval attempts were run back-to-back; the second was rejected by the database itself with a constraint-violation error, which the API translates into a clean 409.
- **Double-spend / forged coupon reuse:** a `UNIQUE` constraint on `coupon_redemptions.coupon_id` means a coupon can be redeemed at most once, full stop, even if two vendors scanned the same coupon at the same microsecond, only one `INSERT` can succeed. Wallet balance changes (top-up, coupon purchase) are wrapped in explicit SQL transactions (`BEGIN`/`COMMIT`/`ROLLBACK`), and the purchase deduction itself uses a single atomic `UPDATE ... WHERE balance >= $amount` rather than a separate check-then-write, closing the race window entirely.

## Anti-Forgery

QR codes (gate pass, coupon collection) are a carrier of an ID only. The server always re-fetches the real record by that ID from the database and checks its actual stored status; the denominations/tier/name printed inside the QR itself are never trusted as ground truth. This means a screenshotted, edited, or replayed QR image can't be used to fabricate a higher-value coupon or alter a pass's tier; only what's in the database matters.

Every ID that ends up inside a QR code (coupons, visitors) is a UUID, not a sequential integer. This prevents an attacker from screenshotting their own coupon (seeing e.g. `id: 1001`) and probing nearby IDs to find other people's coupons.

## Crowd-Peak Load

Node.js is single-threaded for application code; this prototype runs as a single process, suitable for a local/demo deployment but not for genuine fest-day concurrent load. The documented path to handle that without any application code changes is horizontal scaling, running multiple Node processes (e.g. via PM2 cluster mode) behind a load balancer, since no in-memory state is kept between requests (sessions are stateless JWTs, not server-side session storage), so any instance can serve any request.

## Network Drops / Partial Failures

Every multi-step write that must not partially succeed (wallet top-up plus transaction log; coupon purchase deduction plus purchase record) is wrapped in an explicit database transaction, so a dropped connection or a thrown error mid-operation rolls back cleanly rather than leaving, for example, a deducted balance with no purchase record to show for it.

## Known Limitations (acknowledged, not fixed, given the timeline)

- The gatekeeper capability flag (`canScanEntry`) exists in the data model but check-in authorization currently checks role (Admin/FOB) rather than that specific flag, since the JWT payload only carries `{id, role}`.
- Logging out in one browser tab does not instantly reflect in another open tab for the same account (it will on next navigation/refresh); `AuthContext` does not yet have the same cross-tab `storage`-event listener that `ThemeContext` uses.
- No automated test suite covers the concurrency-critical paths (booking conflicts, double-spend) beyond the manual verification described above; this is the next priority if development time continues past submission.
