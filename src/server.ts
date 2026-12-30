import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import express from "express";

const here = path.dirname(fileURLToPath(import.meta.url));

// In production the web assets are bundled next to the compiled server
// (dist/web); in development they live in the repo root (web/).
function findWebDir(): string {
  const bundled = path.join(here, "web");
  if (existsSync(bundled)) return bundled;
  return path.resolve(here, "..", "web");
}

const webDir = findWebDir();
const staticDir = path.join(webDir, "static");
const indexHTML = readFileSync(path.join(webDir, "templates", "index.html"));

const app = express();
app.disable("x-powered-by");

app.use("/static", express.static(staticDir, { index: false }));

app.get("/", (_req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.send(indexHTML);
});

const port = process.env.PORT ?? "8080";
const server = app.listen(port, () => {
  console.log(`s11o.me server listening on :${port}`);
});

function shutdown(): void {
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
