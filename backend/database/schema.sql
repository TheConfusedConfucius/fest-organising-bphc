CREATE TYPE person_role AS ENUM ('admin', 'student', 'fob', 'vendor', 'sponsor', 'visitor', 'special_guest');

--Database of all users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), --Random for security
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role person_role NOT NULL,
  role_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--Database of wallets of all users
CREATE TABLE wallets (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  balance NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0)
);

--Database of events happening in campus
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  fest TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  organizer_phone TEXT NOT NULL,
  clubs TEXT[] DEFAULT '{}',
  CHECK (end_time > start_time)
);

--Database of bookable stuff: rooms, audi, stall space etc.
CREATE TABLE bookables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  resource_type TEXT NOT NULL DEFAULT 'others',
  capacity INTEGER,
  location TEXT
);

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE booking_status AS ENUM ('pending', 'approved', 'rejected');

--Database of bookings happened (who own what at when)
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bookable_id UUID NOT NULL REFERENCES bookables(id),
  requester_id UUID NOT NULL REFERENCES users(id),
  time_range TSTZRANGE NOT NULL,
  purpose TEXT,
  headcount INTEGER,
  status booking_status NOT NULL DEFAULT 'pending',
  EXCLUDE USING gist (bookable_id WITH =, time_range WITH &&) WHERE (status = 'approved')
);

CREATE TYPE purchase_status AS ENUM ('pending_collection', 'collected');

--Database of coupons ordered
CREATE TABLE coupon_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES users(id),
  items JSONB NOT NULL,
  status purchase_status NOT NULL DEFAULT 'pending_collection'
);

CREATE TYPE coupon_status AS ENUM ('unredeemed', 'redeemed');

--Database of minted coupons with ID
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_purchase_id UUID NOT NULL REFERENCES coupon_purchases(id),
  denomination NUMERIC(10,2) NOT NULL,
  status coupon_status NOT NULL DEFAULT 'unredeemed'
);

--Database of redemption of coupons by vendors
CREATE TABLE coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL UNIQUE REFERENCES coupons(id),
  vendor_id UUID NOT NULL REFERENCES users(id),
  amount NUMERIC(10,2) NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--Database of checking ins of users
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES users(id),
  guard_id UUID NOT NULL REFERENCES users(id),
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
