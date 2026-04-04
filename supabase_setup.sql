-- ============================================================
-- DR Screening Assistant — Supabase Setup SQL
-- Run this in: https://supabase.com/dashboard/project/trcqstszuadeyqbjcgmx/sql
-- ============================================================

-- 1. Patient Records Table
CREATE TABLE IF NOT EXISTS patient_records (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_name TEXT,
  age         INTEGER,
  image_url   TEXT,
  severity    TEXT,
  probability FLOAT,
  triage      TEXT,
  mode        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Schema Migration: Ensure all reasoning columns exist in patient_records
ALTER TABLE patient_records ADD COLUMN IF NOT EXISTS severity TEXT;
ALTER TABLE patient_records ADD COLUMN IF NOT EXISTS probability FLOAT;
ALTER TABLE patient_records ADD COLUMN IF NOT EXISTS triage TEXT;
ALTER TABLE patient_records ADD COLUMN IF NOT EXISTS mode TEXT;

-- 2. Doctor Table
CREATE TABLE IF NOT EXISTS doctor (
  id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     TEXT,
  location TEXT,
  contact  TEXT,
  rating   FLOAT,
  specialty TEXT
);

-- Schema Migration: Ensure 'specialty' exists if table was created in an older version
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS specialty TEXT;

-- 3. History Table (Sequential Log)
CREATE TABLE IF NOT EXISTS history (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_id  BIGINT REFERENCES patient_records(id) ON DELETE CASCADE,
  severity    TEXT,
  probability FLOAT,
  mode        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Schema Migration: Ensure all logging columns exist in history
ALTER TABLE history ADD COLUMN IF NOT EXISTS severity TEXT;
ALTER TABLE history ADD COLUMN IF NOT EXISTS probability FLOAT;
ALTER TABLE history ADD COLUMN IF NOT EXISTS mode TEXT;

-- 4. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_name TEXT,
  doctor_id    BIGINT,
  doctor_name  TEXT,
  specialty    TEXT,
  date         DATE,
  time         TEXT,
  status       TEXT DEFAULT 'scheduled',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Prescriptions Table
CREATE TABLE IF NOT EXISTS prescriptions (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_id   BIGINT REFERENCES patient_records(id),
  doctor_name  TEXT,
  medication   TEXT,
  dosage       TEXT,
  instructions TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── RLS Policies (allow public read/insert for demo) ───────────────────────
ALTER TABLE patient_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON patient_records;
CREATE POLICY "Allow all" ON patient_records FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE doctor ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON doctor;
CREATE POLICY "Allow all" ON doctor FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON history;
CREATE POLICY "Allow all" ON history FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON appointments;
CREATE POLICY "Allow all" ON appointments FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON prescriptions;
CREATE POLICY "Allow all" ON prescriptions FOR ALL USING (true) WITH CHECK (true);

-- ─── Seed Doctors ────────────────────────────────────────────────────────────
INSERT INTO doctor (name, location, contact, rating, specialty) VALUES
  ('Dr. Aisha Patel',  'Mumbai',    '+91-9876543210', 4.9, 'Vitreoretinal Surgeon'),
  ('Dr. Rajan Kumar',  'Delhi',     '+91-9123456789', 4.7, 'Retinal Specialist'),
  ('Dr. Meera Nair',   'Bangalore', '+91-9988776655', 4.8, 'Ophthalmologist'),
  ('Dr. Suresh Iyer',  'Chennai',   '+91-9765432100', 4.6, 'Glaucoma Specialist'),
  ('Dr. Priya Sharma', 'Hyderabad', '+91-9871234560', 4.5, 'Diabetic Eye Disease Expert')
ON CONFLICT DO NOTHING;

-- 6. Clinics Table (Outreach Sites)
CREATE TABLE IF NOT EXISTS clinics (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT,
  location    TEXT,
  staff_count INTEGER,
  equipment   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for Clinics
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON clinics;
CREATE POLICY "Allow all" ON clinics FOR ALL USING (true) WITH CHECK (true);

-- Seed Clinics
INSERT INTO clinics (name, location, staff_count, equipment) VALUES
  ('Narayana Reach #1', 'Rural Tumkur', 4, 'Portable Fundus Camera v2'),
  ('EyeCare Rural Unit', 'Chikkaballapur', 3, 'Smart Retinal Scanner'),
  ('Village Health Hub', 'Doddaballapura', 2, 'Handheld Ophthalmoscope')
ON CONFLICT DO NOTHING;

-- ─── Storage Bucket ──────────────────────────────────────────────────────────
-- Reminder: Create 'retina-images' bucket in Supabase Dashboard (Storage tab)
-- Set it to "Public".
