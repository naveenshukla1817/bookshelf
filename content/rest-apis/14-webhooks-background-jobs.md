---
title: "14. Webhooks & Background Queues"
order: 14
readTime: "5 min"
level: "Advanced"
---

# Webhooks & Background Queues

Why should an endpoint that sends a welcome email, generates a PDF invoice, or calls an LLM return `202 Accepted` in 15 milliseconds instead of blocking the HTTP request for 8 seconds?

## The Mental Model: Kitchen Ticket Rail + Wax-Sealed Courier

When you order dinner, the cashier doesn't stand at the register for 20 minutes cooking—they clip a **ticket onto the kitchen rail (background queue)** and hand you a buzzer (`202 Accepted`). **Webhooks** work in reverse: when an external service (Stripe, GitHub) finishes an event, it delivers a signed HTTP `POST` to your URL like a wax-sealed courier letter.

## Offloading Slow Work to a Job Queue

Never block HTTP worker threads on SMTP servers, PDF rendering, or slow third-party APIs. Push a lightweight job into Redis (e.g., **BullMQ** or **Celery**) with automatic retries and exponential backoff:

```javascript
// API handler: enqueue and return 202 immediately
import { Queue } from "bullmq";

const emailQueue = new Queue("emails", { connection: redisConnection });

app.post("/v1/exports", requireAuth, async (req, res) => {
  const job = await emailQueue.add(
    "export-csv",
    { userId: req.user.sub, format: "csv" },
    { attempts: 5, backoff: { type: "exponential", delay: 2000 } }
  );
  res.status(202).json({ jobId: job.id, status: "queued" });
});
```

A separate worker process pulls jobs off `"emails"` asynchronously, isolated from HTTP latency spikes.

## Receiving & Verifying Webhooks (HMAC-SHA256)

Anyone on the internet can `POST` fake JSON to your `/webhooks/stripe` URL claiming `"paid": true`. Always verify the **HMAC-SHA256 signature** over the **raw request bytes** using a constant-time comparison (`crypto.timingSafeEqual`) to prevent timing attacks:

```javascript
import crypto from "node:crypto";
import express from "express";

// IMPORTANT: capture raw Buffer BEFORE express.json() parses/re-formats whitespace
app.post("/webhooks/provider", express.raw({ type: "application/json" }), (req, res) => {
  const sigHeader = req.headers["x-signature-256"]?.toString() || "";
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", process.env.WEBHOOK_SECRET).update(req.body).digest("hex");

  const sigBuf = Buffer.from(sigHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(401).json({ title: "Invalid webhook signature", status: 401 });
  }

  const event = JSON.parse(req.body.toString("utf8"));
  // Deduplicate by event.id because providers retry webhooks on timeouts!
  await webhookQueue.add("process-event", event, { jobId: event.id });
  res.status(200).json({ received: true });
});
```

```diagram
{
  "type": "flow",
  "title": "Async Webhook & Background Job Queue",
  "caption": "Verify the webhook HMAC over raw bytes, enqueue deduplicated work to Redis/BullMQ, reply in milliseconds, and let workers process retries offline.",
  "nodes": [
    { "id": "provider", "label": "Provider POST", "sub": "Signed JSON Event", "tone": "default" },
    { "id": "raw", "label": "express.raw()", "sub": "Keep Raw Bytes", "tone": "amber" },
    { "id": "hmac", "label": "HMAC Verify", "sub": "timingSafeEqual", "tone": "accent" },
    { "id": "queue", "label": "Enqueue Job", "sub": "jobId: event.id", "tone": "accent" },
    { "id": "ack", "label": "200 / 202 Ack", "sub": "Reply in < 20ms", "tone": "emerald" },
    { "id": "worker", "label": "Async Worker", "sub": "DB + Retry Backoff", "tone": "emerald" }
  ],
  "edges": ["raw buffer", "sig valid", "dedupe", "fast ack", "process"]
}
```

## Watch Out: Parsing JSON Before Verifying HMAC & Skipping Replay Checks

If `express.json()` runs globally first and you call `JSON.stringify(req.body)`, tiny whitespace or key-order differences break the HMAC signature check! Always mount `express.raw()` for webhook routes, verify a timestamp window (e.g., reject events older than 5 minutes) to stop replay attacks, and deduplicate by `event.id` because providers guarantee *at-least-once* delivery.

## Key Takeaways

- **Keep HTTP handlers fast with `202 Accepted`**: Offload emails, PDF generation, and heavy jobs to a Redis-backed worker queue with exponential backoff.
- **Verify webhooks over raw bytes**: Mount `express.raw({ type: "application/json" })` before `express.json()` so whitespace isn't altered prior to HMAC calculation.
- **Compare signatures in constant time**: Use `crypto.timingSafeEqual` and check timestamp freshness to defeat timing and replay attacks.
- **Deduplicate by `event.id`**: Webhook providers guarantee at-least-once delivery, so queue jobs and DB handlers must be idempotent.

## Related Chapters

- [11. File Uploads & Streaming](/book/rest-apis/11-file-uploads-streaming)
- [13. Rate Limiting & Idempotency Keys](/book/rest-apis/13-rate-limiting-idempotency)
- [18. Observability, Health Checks & Graceful Shutdown](/book/rest-apis/18-logging-metrics-health)

## Practice

1. Explain why `===` on two HMAC strings leaks information via timing side-channels whereas `crypto.timingSafeEqual` does not.
2. Write a small Node script that signs a JSON Buffer with `WEBHOOK_SECRET` and verifies it with `timingSafeEqual`.
3. Why should a webhook receiver enqueue the verified event and immediately return `200 OK` instead of running 10 seconds of database work inline?

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Standard string comparison (`===`) short-circuits at the very first mismatched character. By measuring nanosecond response-time differences across many guesses, an attacker can deduce the correct HMAC byte by byte. `crypto.timingSafeEqual` compares every byte in constant time regardless of where a mismatch occurs.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
import crypto from "node:crypto";

const secret = "whsec_test_secret";
const rawBody = Buffer.from(JSON.stringify({ id: "evt_1", type: "invoice.paid" }));

const signature = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

const sigBuf = Buffer.from(signature);
const expBuf = Buffer.from(expected);
const isValid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
console.log({ isValid }); // { isValid: true }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Most webhook providers enforce tight delivery timeouts (typically 3–5 seconds). If your handler spends 10 seconds updating databases inline, the provider marks the delivery as failed, retries it repeatedly, and floods your API with duplicate webhooks—even though your DB update might actually be succeeding slowly.

</details>
