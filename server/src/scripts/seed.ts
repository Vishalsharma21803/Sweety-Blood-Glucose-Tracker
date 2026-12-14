import { DEMO_DOCTOR, DEMO_PASSWORD, DEMO_PATIENT } from '../constants/demo.ts';
import { pool } from '../db/pool.ts';
import { resetDemoData } from '../modules/demo/demo.service.ts';
import { redis } from '../redis/client.ts';

await resetDemoData();
console.log(`Demo accounts are ready. Password for both: ${DEMO_PASSWORD}`);
console.log(`  Patient: ${DEMO_PATIENT.email}`);
console.log(`  Doctor:  ${DEMO_DOCTOR.email}`);
redis.disconnect();
await pool.end();
