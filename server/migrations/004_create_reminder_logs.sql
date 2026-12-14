CREATE TABLE reminder_logs (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reminder_date  DATE NOT NULL,
  readings_count INTEGER NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Lets the job run again without writing the same reminder twice.
  CONSTRAINT reminder_logs_one_per_day UNIQUE (user_id, reminder_date)
);
