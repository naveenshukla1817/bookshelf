---
title: "09. Authentication: Sessions vs JWT"
order: 9
readTime: "10 min"
level: "Intermediate"
---

# Authentication: Sessions vs JWT

Why can't you instantly "log out" a leaked JWT the way you can delete a session row in Redis—and why is storing JWTs in `localStorage` an XSS gift?

## The Mental Model: Coat-Check Ticket vs. Signed Wristband

A **stateful session** is a coat-check ticket: the browser holds an opaque random ID, and the server checks Redis/Postgres on every request to see who owns it (easy to revoke anytime). A **JWT (JSON Web Token)** is a tamper-proof stamped wristband: any server can verify the cryptographic signature offline without hitting a database, until it expires.

## Never Store Plaintext Passwords: Use `argon2` or `bcrypt`

Passwords must be hashed with a slow, salted, memory-hard algorithm—never fast hashes like SHA-256:

```javascript
import argon2 from "argon2";

export async function hashPassword(plainPassword) {
  return argon2.hash(plainPassword, { type: argon2.argon2id });
}

export async function verifyPassword(hash, plainPassword) {
  return argon2.verify(hash, plainPassword);
}
```

## Comparing Sessions vs. Access + Refresh JWTs

| Dimension | Stateful Sessions (Cookie + Redis) | Stateless JWT (Access + Refresh) |
| :--- | :--- | :--- |
| **Instant Revocation** | Yes (`DEL session:id`) | Only for refresh token; access token lives until `exp` |
| **Server Storage** | Needs Redis/DB lookup per request | Zero lookup for short-lived access token |
| **Best Fit** | Web apps on same domain/subdomain | Mobile apps, microservices, third-party API clients |

For browser apps, deliver tokens or session IDs in **`HttpOnly; Secure; SameSite=Lax`** cookies so JavaScript (`document.cookie`) cannot read them during an XSS attack:

```javascript
res.cookie("refresh_token", refreshToken, {
  httpOnly: true,  // Inaccessible to JS (XSS protection)
  secure: true,    // HTTPS only
  sameSite: "lax", // Blocks most CSRF attacks
  path: "/v1/auth/refresh",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
```

## Signing & Verifying Short-Lived Access JWTs

Keep access tokens short (**5–15 minutes**) and verify both the signature and expected `alg` explicitly:

```javascript
import jwt from "jsonwebtoken";

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { algorithm: "HS256", expiresIn: "15m", issuer: "codeshelf-api" }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"], // Prevents alg=none or RS256/HS256 confusion attacks
    issuer: "codeshelf-api",
  });
}
```

## Watch Out: Putting Secrets in JWT Payloads & Ignoring `algorithms`

A JWT's header and payload are **Base64URL-encoded, NOT encrypted**—anyone can decode `eyJ...` in milliseconds, so never put passwords, SSNs, or private data inside claims. Also always pass `algorithms: ["HS256"]` to `jwt.verify()` to block algorithm-downgrade attacks.

## Practice

1. Hash a password with `argon2id`, then verify both a matching password (`true`) and a wrong password (`false`).
2. Decode the middle segment of any JWT using `Buffer.from(payload, "base64url").toString()` and inspect `sub`, `iat`, and `exp`.
3. Design a refresh-token rotation flow where reusing an already-rotated refresh token revokes the entire token family.
