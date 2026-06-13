import { spawnSync } from "node:child_process";
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const databasePath = join(process.cwd(), "prisma", "dev.db");
const migrationPaths = [
  join(process.cwd(), "prisma", "migrations", "20260512162000_init", "migration.sql"),
  join(process.cwd(), "prisma", "migrations", "20260513090000_job_intelligence_phase1", "migration.sql"),
  join(process.cwd(), "prisma", "migrations", "20260513103000_job_intelligence_phase2", "migration.sql"),
  join(process.cwd(), "prisma", "migrations", "20260608090000_resume_experience_years", "migration.sql")
];

if (existsSync(databasePath)) {
  unlinkSync(databasePath);
}

for (const migrationPath of migrationPaths) {
  const result = spawnSync("sqlite3", [databasePath, `.read ${migrationPath}`], {
    stdio: "inherit"
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
