import { createApp } from './app.ts';
import { env } from './config/env.ts';
import { pool } from './db/pool.ts';

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`Sweety API listening on port ${env.PORT}`);
});

function shutDown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', shutDown);
process.on('SIGINT', shutDown);
