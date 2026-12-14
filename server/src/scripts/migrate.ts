import { migrate } from '../db/migrate.ts';
import { pool } from '../db/pool.ts';

const applied = await migrate();
console.log(applied.length > 0 ? `Applied: ${applied.join(', ')}` : 'Database is up to date.');
await pool.end();
