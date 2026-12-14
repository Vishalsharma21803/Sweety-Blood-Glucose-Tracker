-- The doctor a patient has chosen to share reports with. NULL means nobody.
ALTER TABLE users
  ADD COLUMN doctor_id INTEGER REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX users_doctor_id_idx ON users (doctor_id);
