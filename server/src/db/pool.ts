import pg from 'pg';
import { env } from '../config/env.ts';

// Keep DATE columns as 'YYYY-MM-DD'. By default pg turns them into JS Date
// objects at local midnight, which can shift the day.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 5 });

// Hosted databases close idle connections. Without this listener, that would
// crash the process. The pool opens a new connection on the next query.
pool.on('error', (error) => {
  console.error('Idle database connection closed:', error.message);
});
