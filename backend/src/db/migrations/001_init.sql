-- Inisialisasi skema database untuk Ticketing & Inventory

-- Ekstensi untuk UUID
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enum untuk peran pengguna
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'it', 'maintenance', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Enum untuk status tiket
DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Enum untuk divisi jadwal
DO $$ BEGIN
  CREATE TYPE division_type AS ENUM ('it', 'maintenance');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keycloak_id TEXT UNIQUE,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  role user_role NOT NULL DEFAULT 'user'
);

-- Tabel sla
CREATE TABLE IF NOT EXISTS sla (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  response_time INTEGER NOT NULL, -- menit
  resolution_time INTEGER NOT NULL -- menit
);

-- Tabel ticket_types
CREATE TABLE IF NOT EXISTS ticket_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  sla_id UUID REFERENCES sla(id) ON DELETE SET NULL,
  description TEXT
);

-- Tabel tickets
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  status ticket_status NOT NULL DEFAULT 'open',
  type_id UUID REFERENCES ticket_types(id) ON DELETE SET NULL,
  priority TEXT,
  sla_id UUID REFERENCES sla(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_assigned ON tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);

-- Trigger untuk updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tickets_updated ON tickets;
CREATE TRIGGER trg_tickets_updated
BEFORE UPDATE ON tickets
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Tabel schedules
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  division division_type NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_schedules_user ON schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_schedules_active ON schedules(is_active);

-- Tabel inventory
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  location TEXT,
  description TEXT,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel ticket_comments
CREATE TABLE IF NOT EXISTS ticket_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  comment TEXT,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket ON ticket_comments(ticket_id);



