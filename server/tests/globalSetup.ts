import type { TestProject } from 'vitest/node';

/** Brings the test database up to date once, before any test file runs. */
export default async function setup(project: TestProject) {
  Object.assign(process.env, project.config.env);
  const { migrate } = await import('../src/db/migrate.ts');
  const { pool } = await import('../src/db/pool.ts');
  await migrate();
  await pool.end();
}
