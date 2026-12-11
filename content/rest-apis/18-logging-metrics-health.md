---
title: "18. Observability, Health Checks & Graceful Shutdown"
order: 18
readTime: "9 min"
level: "Advanced"
---

# Observability, Health Checks & Graceful Shutdown

Why does rolling out a new version of your API drop 5% of active requests with `502 Bad Gateway`—even when your code has zero bugs?

## The Mental Model: Black-Box Flight Recorder + Closing Shop Politely

In production, `console.log("here")` vanishes into noise. **Structured JSON logs** with correlation IDs act like an airplane flight recorder when debugging incidents at 3 AM. Meanwhile, **health checks** tell Kubernetes/load balancers when you're ready for traffic, and **graceful shutdown** locks the front door on `SIGTERM` while letting customers already inside finish paying before turning off the lights.

## Structured JSON Logging & Redaction

Use a fast structured logger like **`pino`** that outputs single-line JSON and automatically redacts sensitive fields:

```javascript
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "*.password", "*.token"],
    censor: "[REDACTED]",
  },
});

// Inside request middleware:
logger.info({ requestId: req.id, userId: req.user?.sub, status: res.statusCode, durationMs }, "request completed");
```

Every log entry is instantly searchable in Datadog, Grafana Loki, or CloudWatch by `requestId` or `userId` without fragile regexes.

## `/healthz` (Liveness) vs. `/readyz` (Readiness)

| Endpoint | Question Answered | Checks | Failure Action |
| :--- | :--- | :--- | :--- |
| `GET /healthz` | "Is the Node process alive?" | Process responds `200` immediately | Orchestrator restarts container |
| `GET /readyz` | "Can it serve real traffic?" | `SELECT 1` on Postgres + Redis `PING` | Load balancer stops routing new requests |

```javascript
app.get("/healthz", (_req, res) => res.status(200).json({ status: "ok" }));

app.get("/readyz", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    await redis.ping();
    res.status(200).json({ status: "ready" });
  } catch (err) {
    logger.error({ err }, "Readiness check failed");
    res.status(503).json({ status: "unavailable" });
  }
});
```

## Graceful Shutdown on `SIGTERM`

When deploying a new container, Docker/Kubernetes sends `SIGTERM` and waits ~30 seconds before sending `SIGKILL`. If you don't handle `SIGTERM`, in-flight requests get severed mid-response (`502`):

```javascript
const server = app.listen(process.env.PORT || 4000);

async function shutdown(signal) {
  logger.info({ signal }, "Shutting down gracefully...");
  server.close(async () => {        // 1. Stop accepting new TCP connections; finish active ones
    await pool.end();               // 2. Drain Postgres connection pool
    await redis.quit();             // 3. Close Redis cleanly
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 15_000).unref(); // Force exit if hung
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
```

## Watch Out: Putting `SELECT 1` Inside `/healthz`

If `/healthz` (liveness) checks Postgres and Postgres has a 10-second hiccup, Kubernetes thinks every API pod is dead and **restarts your entire fleet simultaneously**, causing a cascading outage when Postgres recovers! Keep `/healthz` dependency-free and put DB/Redis checks in `/readyz`.

## Practice

1. Configure `pino` with `redact` and verify that logging `{ password: "secret", headers: { authorization: "Bearer xyz" } }` prints `[REDACTED]`.
2. Implement `/healthz` and `/readyz` and verify `/readyz` returns `503` when the database connection is unavailable.
3. Simulate a slow `3s` endpoint, send `SIGINT` (`Ctrl+C`), and verify the in-flight request completes with `200` before Node exits.
