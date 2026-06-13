import { runJobIngestion } from "../lib/ingestion/pipeline";

const intervalHours = Number(process.env.INGESTION_INTERVAL_HOURS ?? 4);
const intervalMs = Math.max(1, intervalHours) * 60 * 60 * 1000;

async function tick() {
  const started = new Date();
  console.log(`[ingestion] starting ${started.toISOString()}`);
  const logs = await runJobIngestion();
  console.log(
    `[ingestion] completed ${logs.length} sources`,
    logs.map((log) => `${log.sourceName}:${log.status}`).join(", ")
  );
}

void tick();
setInterval(() => {
  void tick().catch((error) => console.error("[ingestion] failed", error));
}, intervalMs);
