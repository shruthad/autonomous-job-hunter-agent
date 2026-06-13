import { spawnSync } from "node:child_process";
import { join } from "node:path";

const databasePath = join(process.cwd(), "prisma", "dev.db");
const migrationPath = join(
  process.cwd(),
  "prisma",
  "migrations",
  "20260513090000_job_intelligence_phase1",
  "migration.sql"
);

const result = spawnSync("sqlite3", [databasePath, `.read ${migrationPath}`], {
  stdio: "inherit"
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
