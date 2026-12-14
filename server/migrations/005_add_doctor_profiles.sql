-- Shown to patients who are looking for their doctor. Empty for patients.
ALTER TABLE users
  ADD COLUMN specialty TEXT,
  ADD COLUMN clinic    TEXT,
  -- Sample accounts from the seed script, so that nobody mistakes them for real people.
  ADD COLUMN is_demo   BOOLEAN NOT NULL DEFAULT false;
