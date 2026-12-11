---
title: "14. Webhooks & Background Queues"
order: 14
readTime: "10 min"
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

## Watch Out: Parsing JSON Before Verifying HMAC & Skipping Replay Checks

If `express.json()` runs globally first and you call `JSON.stringify(req.body)`, tiny whitespace or key-order differences break the HMAC signature check! Always mount `express.raw()` for webhook routes, verify a timestamp window (e.g., reject events older than 5 minutes) to stop replay attacks, and deduplicate by `event.id` because providers guarantee *at-least-once* delivery.

## Practice

1. Explain why `===` on two HMAC strings leaks information via timing side-channels whereas `crypto.timingSafeEqual` does not.
2. Write a small Node script that signs a JSON Buffer with `WEBHOOK_SECRET` and verifies it with `timingSafeEqual`.
3. Why should a webhook receiver enqueue the verified event and immediately return `200 OK` instead of running 10 seconds of database work inline?
