---
title: "16. API Security & OWASP Top 10"
order: 16
readTime: "5 min"
level: "Advanced"
---

# API Security & OWASP Top 10

How can an endpoint that lets users save a "preview URL" accidentally hand attackers full access to your cloud provider's internal AWS metadata credentials?

## The Mental Model: Defense in Depth at Every Layer

Never rely on one firewall or one middleware to keep an API safe. Think of security like concentric rings: **strict headers** harden responses, **explicit allowlists** block mass assignment, **SSRF guards** stop your server from acting as a proxy into your private network, and **secret hygiene** ensures leaked `.env` files can't happen.

## Hardening Security Headers With `helmet`

Set baseline HTTP security headers across every response and hide framework fingerprints:

```javascript
import helmet from "helmet";

app.disable("x-powered-by"); // Don't advertise Express version
app.use(
  helmet({
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"] } },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    frameguard: { action: "deny" },
  })
);
```

## Stopping Mass Assignment & Excessive Data Exposure

**Mass assignment** happens when you pass `req.body` directly into an ORM (`User.update(req.user.sub, req.body)`), allowing `{ "role": "admin", "plan": "enterprise" }` to overwrite protected columns. Always destructure explicit fields from your validated schema, and return explicit column projections (`SELECT id, email, name`—never `SELECT *` that leaks `password_hash`).

## Preventing SSRF (Server-Side Request Forgery)

Whenever your backend fetches a user-supplied URL (like fetching a bookmark's `<title>` or firing a custom webhook), an attacker can pass `http://169.254.169.254/latest/meta-data/` or `http://127.0.0.1:5432`. Block private/loopback IPs *after* DNS resolution:

```javascript
import dns from "node:dns/promises";
import net from "node:net";

function isPrivateIp(ip) {
  return (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("169.254.") || // Cloud metadata IP!
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
  );
}

export async function assertSafeOutboundUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:") throw new Error("Only HTTPS URLs allowed");
  const { address } = await dns.lookup(parsed.hostname);
  if (net.isIP(address) && isPrivateIp(address)) {
    throw new Error("Blocked private network target (SSRF)");
  }
}
```

## Secret Hygiene & Rotation

Never commit `.env` files to Git—keep `.env` in `.gitignore` and commit only `.env.example` with dummy values. Validate required environment variables at boot (crash fast if `JWT_ACCESS_SECRET` is missing or under 32 bytes), and design key verification to accept `[currentKey, previousKey]` so you can rotate secrets with zero downtime.

## Watch Out: DNS Rebinding & Redirect Bypass in SSRF Checks

Checking `parsed.hostname` with a regex like `!url.includes("localhost")` is bypassed trivially by `http://127.0.0.1.nip.io` or an HTTP `302` redirect pointing to `169.254.169.254`. Always resolve DNS first, validate the IP, and pass `redirect: "error"` to `fetch()`.

## Key Takeaways

- **Defense in depth**: Layer `helmet` security headers, strict Zod schemas, explicit SQL column projections, and boot-time secret checks.
- **Stop mass assignment**: Never pass `req.body` directly into ORM updates; destructure only allowlisted fields from validated inputs.
- **Defend against SSRF**: Resolve DNS first, block loopback/private/metadata (`169.254.169.254`) IP ranges, and disable HTTP redirects on outbound fetches.
- **Practice secret hygiene**: Keep `.env` out of Git, fail fast if secrets are weak/missing at boot, and support dual-key rotation.

## Related Chapters

- [05. Request Validation & Input Contracts](/book/rest-apis/05-validation-sanitization)
- [10. Authorization, RBAC & Stopping IDOR](/book/rest-apis/10-authorization-rbac-idor)
- [SQL Injection & App Integration](/book/sql/19-sql-injection-app-integration)

## Practice

1. Audit `await db.users.update(id, req.body)` and rewrite it using an explicit `Pick` / Zod schema allowlist.
2. Test `assertSafeOutboundUrl` against `https://localhost`, `http://example.com`, and `https://169.254.169.254`.
3. Write a boot-time `env.js` validator using Zod that exits with code `1` if `JWT_ACCESS_SECRET` is shorter than 32 characters.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const UpdateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    bio: z.string().trim().max(300).optional(),
  })
  .strict();

const parsed = UpdateProfileSchema.parse(req.body);
await db.users.update(req.user.sub, {
  ...(parsed.name !== undefined ? { name: parsed.name } : {}),
  ...(parsed.bio !== undefined ? { bio: parsed.bio } : {}),
});
```

Even if the attacker sends `{"role": "admin"}`, `.strict()` rejects it and only `name`/`bio` can ever reach the database.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

- `https://localhost`: DNS resolves to `127.0.0.1` or `::1` -> `isPrivateIp` returns `true` -> throws `"Blocked private network target (SSRF)"`.
- `http://example.com`: `parsed.protocol !== "https:"` -> throws `"Only HTTPS URLs allowed"`.
- `https://169.254.169.254`: `address` starts with `169.254.` -> throws `"Blocked private network target (SSRF)"`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
import { z } from "zod";

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 chars"),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}
export const env = parsed.data;
```

</details>
