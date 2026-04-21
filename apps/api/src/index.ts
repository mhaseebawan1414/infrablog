import { createApp } from "./app.js";
import { startScheduler } from "./lib/scheduler.js";

const port = Number(process.env.PORT ?? 4000);
const app = createApp();
startScheduler();

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.warn(`[infrablog-api] listening on http://localhost:${port}`);
});
