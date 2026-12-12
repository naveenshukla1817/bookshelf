---
title: "09. Authentication: Sessions vs JWT"
order: 9
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Stateless JWT Auth & Verification",
  "caption": "Login hashes and issues a short-lived signed JWT; every subsequent API call verifies the signature and expiry locally with zero database hits.",
  "nodes": [
    { "id": "login", "label": "POST /login", "sub": "Verify argon2id", "tone": "default" },
    { "id": "sign", "label": "Sign Tokens", "sub": "HS256 + HttpOnly", "tone": "accent" },
    { "id": "req", "label": "API Request", "sub": "Bearer <JWT>", "tone": "default" },
    { "id": "verify", "label": "jwt.verify()", "sub": "Check alg & exp", "tone": "amber" },
    { "id": "claims", "label": "req.user", "sub": "{ sub, role }", "tone": "emerald" },
    { "id": "route", "label": "Protected Route", "sub": "Zero DB Lookup", "tone": "emerald" }
  ],
  "edges": ["valid creds", "client stores", "Authorization", "sig OK", "proceed"]
}
```

## Watch Out: Putting Secrets in JWT Payloads & Ignoring `algorithms`

A JWT's header and payload are **Base64URL-encoded, NOT encrypted**—anyone can decode `eyJ...` in milliseconds, so never put passwords, SSNs, or private data inside claims. Also always pass `algorithms: ["HS256"]` to `jwt.verify()` to block algorithm-downgrade attacks.

## Key Takeaways

- **Hash passwords with `argon2id`**: Never store plaintext or fast SHA-256 hashes; memory-hard salted hashing resists GPU brute-forcing.
- **Pick sessions vs. JWTs intentionally**: Stateful Redis sessions allow instant revocation, while short-lived (5–15 min) JWTs verify offline without DB lookups.
- **Protect browser tokens in `HttpOnly` cookies**: Setting `httpOnly: true`, `secure: true`, and `sameSite: "lax"` blocks XSS scripts from reading tokens via `document.cookie`.
- **Enforce `algorithms` on `jwt.verify()`**: Always pin allowed signing algorithms and never store confidential data inside Base64URL-encoded JWT claims.

## Related Chapters

- [10. Authorization, RBAC & Stopping IDOR](/book/rest-apis/10-authorization-rbac-idor)
- [16. API Security & OWASP Top 10](/book/rest-apis/16-api-security-owasp)
- [20. Capstone: Production Bookmark & Auth API](/book/rest-apis/20-capstone-bookmark-api)

## Practice

1. Hash a password with `argon2id`, then verify both a matching password (`true`) and a wrong password (`false`).
2. Decode the middle segment of any JWT using `Buffer.from(payload, "base64url").toString()` and inspect `sub`, `iat`, and `exp`.
3. Design a refresh-token rotation flow where reusing an already-rotated refresh token revokes the entire token family.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
import argon2 from "argon2";

const hash = await argon2.hash("correct-horse-battery", { type: argon2.argon2id });
console.log(await argon2.verify(hash, "correct-horse-battery")); // true
console.log(await argon2.verify(hash, "wrong-password"));        // false
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c3JfMSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxNzAwMDAwOTAwfQ.sig";
const [, payload] = token.split(".");
const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
console.log(claims); // { sub: "usr_1", iat: 1700000000, exp: 1700000900 }
```

Notice `exp - iat === 900` seconds (15 minutes), demonstrating that anyone holding the token can read its claims without knowing the signing secret.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Store each refresh token in the database with `(id, family_id, user_id, token_hash, revoked_at, replaced_by)`:

1. When `POST /v1/auth/refresh` arrives, look up `sha256(token)`.
2. If `replaced_by` is already set (or `revoked_at` is non-null), an old token was replayed—indicating theft! Immediately run `UPDATE refresh_tokens SET revoked_at = NOW() WHERE family_id = $1` and return `401`.
3. Otherwise, inside a transaction, mark the current token as replaced, issue a new refresh token in the same `family_id`, and return a fresh access + refresh pair.

</details>
