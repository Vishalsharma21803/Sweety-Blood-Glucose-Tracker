-- The range a patient chose for their own chart. Both ends are set, or neither.
ALTER TABLE users
  ADD COLUMN target_low  INTEGER,
  ADD COLUMN target_high INTEGER,
  ADD CONSTRAINT users_target_range_check CHECK (
    (target_low IS NULL AND target_high IS NULL)
    OR (target_low IS NOT NULL AND target_high IS NOT NULL
        AND target_low >= 40 AND target_high <= 600 AND target_low < target_high)
  );
