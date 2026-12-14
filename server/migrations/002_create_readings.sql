CREATE TABLE readings (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot         TEXT NOT NULL
               CHECK (slot IN ('morning', 'after_breakfast', 'after_lunch', 'after_dinner')),
  value_mg_dl  INTEGER NOT NULL CHECK (value_mg_dl BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- One reading per slot per day. With 4 slots this also caps a day at 4
  -- readings, even when two requests arrive at the same moment.
  CONSTRAINT readings_one_per_slot UNIQUE (user_id, reading_date, slot)
);
