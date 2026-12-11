---
title: "12. Caching: HTTP Headers, ETag & Redis"
order: 12
readTime: "10 min"
level: "Intermediate"
---

# Caching: HTTP Headers, ETag & Redis

How do you make the same `GET /v1/bookmarks` endpoint drop from 85 ms to 1 ms—while ensuring a user who edits a bookmark never sees stale data?

## The Mental Model: Sticky Note on the Desk vs. Fingerprint Check

Caching operates at two layers. **HTTP caching** (`Cache-Control`, `ETag`) lets the client or CDN skip downloading unchanged payloads (`304 Not Modified`). **Server-side Redis caching** keeps hot database query results in RAM so your API avoids repeating expensive SQL joins across thousands of users.

## HTTP `Cache-Control` & Conditional `ETag` (`304`)

Use `Cache-Control` to declare *who* may cache a response and for *how long*, and use `ETag` (a hash of the payload) to validate freshness cheaply:

```javascript
import crypto from "node:crypto";

app.get("/v1/public/catalog", async (req, res) => {
  const catalog = await catalogService.getPublicItems();
  const body = JSON.stringify(catalog);
  const etag = `"${crypto.createHash("sha256").update(body).digest("hex").slice(0, 16)}"`;

  // Public CDN & browser cache for 60s; serve stale briefly while revalidating
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=30");
  res.setHeader("ETag", etag);

  if (req.headers["if-none-match"] === etag) {
    return res.status(304).end(); // Zero body bytes sent!
  }
  res.status(200).type("application/json").send(body);
});
```

| Directive | Meaning | Use Case |
| :--- | :--- | :--- |
| `no-store` | Never save anywhere | Passwords, tokens, bank balances |
| `private, max-age=30` | Browser may cache; shared CDN must NOT | User-specific dashboard data |
| `public, max-age=300` | CDNs and browsers may share cache | Public docs, product catalog |

## Redis Cache-Aside Pattern & Invalidation

In the **cache-aside** pattern, the application checks Redis first, falls back to Postgres on a miss, stores the serialized JSON with a TTL, and explicitly deletes the key on writes:

```javascript
export async function getUserProfile(userId) {
  const key = `user:profile:${userId}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached); // Cache HIT

  const user = await userRepo.findById(userId); // Cache MISS
  if (user) {
    await redis.set(key, JSON.stringify(user), { EX: 300 }); // 5-min TTL safety net
  }
  return user;
}

export async function updateUserProfile(userId, patch) {
  const updated = await userRepo.update(userId, patch);
  await redis.del(`user:profile:${userId}`); // Invalidate immediately on write!
  return updated;
}
```

## Watch Out: Caching Authenticated Data on a Shared CDN & Cache Stampedes

Setting `Cache-Control: public` on `/v1/me` lets a CDN serve User A's private profile to User B! Always use `private` or `no-store` for authenticated endpoints (or include `Vary: Authorization`). On high-traffic keys, also beware **cache stampedes**—when a popular key expires and 500 concurrent requests slam Postgres simultaneously; mitigate with jittered TTLs or short single-flight locks.

## Practice

1. Test an `ETag` round-trip locally: fetch `/v1/public/catalog`, copy the `ETag` header, and re-request with `-H 'If-None-Match: "..."'` to verify `304 Not Modified`.
2. Pick the right `Cache-Control` header for: (a) `/v1/auth/me`, (b) `/v1/currencies`, (c) `/v1/invoices/99.pdf`.
3. Add a Redis cache-aside wrapper around a simulated slow `300ms` query and invalidate the key inside the `PATCH` handler.
