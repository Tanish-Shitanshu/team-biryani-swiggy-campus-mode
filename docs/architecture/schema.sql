-- TEAM BIRYANI — Swiggy Campus Mode Production PostgreSQL DDL Reference
-- Runtime prototype uses the atomic JSON-file repository (src/lib/db/repository.ts)
-- so it runs 100% keyless offline & on serverless platforms with zero external DB setup.
-- Below is the exact normalized relational schema for Swiggy production rollout.

CREATE TABLE students (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  first_name        TEXT NOT NULL,
  dept              TEXT NOT NULL,
  year              SMALLINT NOT NULL,
  hostel_id         TEXT NOT NULL,
  drop_zone         TEXT NOT NULL,
  veg               BOOLEAN NOT NULL DEFAULT false,
  upi_vpa           TEXT NOT NULL,
  mess_ratings_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  vibe_dna_json     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE restaurants (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  area            TEXT NOT NULL CHECK (area IN ('campus', 'city')),
  cuisines        TEXT[] NOT NULL,
  rating          NUMERIC(2,1) NOT NULL,
  prep_min        INT NOT NULL,
  distance_km     NUMERIC(4,2) NOT NULL,
  delivery_fee    INT NOT NULL,
  min_order       INT NOT NULL,
  is_dineout      BOOLEAN NOT NULL DEFAULT false,
  artwork_key     TEXT NOT NULL
);

CREATE TABLE menu_items (
  id              TEXT PRIMARY KEY,
  restaurant_id   TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  price           INT NOT NULL,
  veg             BOOLEAN NOT NULL,
  egg             BOOLEAN NOT NULL DEFAULT false,
  protein_grams   INT,
  rating          NUMERIC(2,1) NOT NULL
);

CREATE TABLE delivery_pools (
  id              TEXT PRIMARY KEY,
  anchor_id       TEXT NOT NULL REFERENCES students(id),
  restaurant_id   TEXT NOT NULL REFERENCES restaurants(id),
  drop_zone       TEXT NOT NULL,
  window_minutes  INT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('open', 'closed', 'expired')),
  is_mess_escape  BOOLEAN NOT NULL DEFAULT false,
  settlement_json JSONB,
  opens_at        TIMESTAMPTZ NOT NULL,
  closes_at       TIMESTAMPTZ NOT NULL
);

CREATE TABLE pool_participants (
  pool_id           TEXT NOT NULL REFERENCES delivery_pools(id) ON DELETE CASCADE,
  student_id        TEXT NOT NULL,
  is_anchor         BOOLEAN NOT NULL DEFAULT false,
  mode              TEXT NOT NULL CHECK (mode IN ('shared_bag', 'ride_along')),
  subtotal          INT NOT NULL,
  delivery_fee_paid INT NOT NULL,
  coins_earned      INT NOT NULL DEFAULT 0,
  joined_at         TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (pool_id, student_id)
);

CREATE TABLE orders (
  id              TEXT PRIMARY KEY,
  student_id      TEXT NOT NULL REFERENCES students(id),
  restaurant_id   TEXT NOT NULL REFERENCES restaurants(id),
  pool_id         TEXT REFERENCES delivery_pools(id),
  items_json      JSONB NOT NULL,
  subtotal        INT NOT NULL,
  delivery_fee    INT NOT NULL,
  platform_fee    INT NOT NULL,
  tax             INT NOT NULL,
  coins_used      INT NOT NULL DEFAULT 0,
  total           INT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('placed', 'preparing', 'picked_up', 'delivered')),
  placed_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE coin_ledger (
  id              TEXT PRIMARY KEY,
  student_id      TEXT NOT NULL REFERENCES students(id),
  amount          INT NOT NULL,
  reason          TEXT NOT NULL,
  formula         TEXT NOT NULL,
  ref_type        TEXT NOT NULL,
  ref_id          TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE wall_posts (
  id              TEXT PRIMARY KEY,
  author_id       TEXT NOT NULL REFERENCES students(id),
  type            TEXT NOT NULL CHECK (type IN ('post', 'poll', 'reorder_card')),
  content         TEXT NOT NULL,
  meta_json       JSONB,
  likes           TEXT[] NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id              TEXT PRIMARY KEY,
  source          TEXT NOT NULL,
  action          TEXT NOT NULL,
  actor_id        TEXT,
  summary         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
