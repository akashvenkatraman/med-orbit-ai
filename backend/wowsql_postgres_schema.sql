-- Diabetic Retinopathy platform — Postgres tables for WowSQL
-- Run in the WowSQL project SQL editor (same engine as legacy supabase_setup.sql)

CREATE TABLE IF NOT EXISTS patient_records (
  id          BIGSERIAL PRIMARY KEY,
  patient_name TEXT,
  age         INTEGER,
  image_url   TEXT,
  severity    TEXT,
  probability DOUBLE PRECISION,
  triage      TEXT,
  mode        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctor (
  id       BIGSERIAL PRIMARY KEY,
  name     TEXT,
  location TEXT,
  contact  TEXT,
  rating   DOUBLE PRECISION,
  specialty TEXT
);

CREATE TABLE IF NOT EXISTS history (
  id          BIGSERIAL PRIMARY KEY,
  patient_id  BIGINT REFERENCES patient_records(id) ON DELETE CASCADE,
  severity    TEXT,
  probability DOUBLE PRECISION,
  mode        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id           BIGSERIAL PRIMARY KEY,
  patient_name TEXT,
  doctor_id    BIGINT,
  doctor_name  TEXT,
  specialty    TEXT,
  date         DATE,
  time         TEXT,
  status       TEXT DEFAULT 'scheduled',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id           BIGSERIAL PRIMARY KEY,
  patient_id   BIGINT REFERENCES patient_records(id),
  doctor_name  TEXT,
  medication   TEXT,
  dosage       TEXT,
  instructions TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Seed doctors once (safe to re-run)
INSERT INTO doctor (name, location, contact, rating, specialty)
SELECT v.name, v.location, v.contact, v.rating, v.specialty
FROM (
  VALUES
    ('Dr. Aisha Patel', 'Mumbai', '+91-9876543210', 4.9::float, 'Vitreoretinal Surgeon'),
    ('Dr. Rajan Kumar', 'Delhi', '+91-9123456789', 4.7::float, 'Retinal Specialist'),
    ('Dr. Meera Nair', 'Bangalore', '+91-9988776655', 4.8::float, 'Ophthalmologist'),
    ('Dr. Suresh Iyer', 'Chennai', '+91-9765432100', 4.6::float, 'Glaucoma Specialist'),
    ('Dr. Priya Sharma', 'Hyderabad', '+91-9871234560', 4.5::float, 'Diabetic Eye Disease Expert')
) AS v(name, location, contact, rating, specialty)
WHERE NOT EXISTS (SELECT 1 FROM doctor LIMIT 1);
