---
title: "10. Authorization, RBAC & Stopping IDOR"
order: 10
readTime: "4 min"
level: "Intermediate"
---

# Authorization, RBAC & Stopping IDOR

How can an API with rock-solid JWT authentication still let User A delete User B's private invoices simply by changing `/invoices/1042` to `/invoices/1043`?

## The Mental Model: Airport Ticket vs. Hotel Keycard

**Authentication (`401`)** proves *who you are* (checking your passport at the airport). **Authorization (`403`)** proves *what you are allowed to touch* (your keycard opens Room 408, not Room 409). Passing authentication never grants permission to read someone else's records.

## `401 Unauthorized` vs. `403 Forbidden`

| Status | Meaning | When to Return |
| :--- | :--- | :--- |
| `401` | Unauthenticated | No `Authorization` header, invalid signature, or expired JWT |
| `403` | Forbidden | Valid user identity, but wrong role or not the resource owner |

*Pro tip: On private resources, some security-sensitive APIs intentionally return `404` instead of `403` so attackers cannot even enumerate which IDs exist.*

## Middleware Guards: AuthN + RBAC

Separate authentication (`requireAuth`) from role checks (`requireRole`):

```javascript
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ title: "Unauthorized", status: 401 });
  }
  try {
    req.user = verifyAccessToken(header.slice(7)); // { sub, role }
    next();
  } catch {
    return res.status(401).json({ title: "Invalid or expired token", status: 401 });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ title: "Forbidden", status: 403 });
    }
    next();
  };
}
```

## Stopping IDOR (Insecure Direct Object Reference)

**IDOR** (OWASP API1:2023 — Broken Object Level Authorization) is the #1 real-world API vulnerability. It happens whenever an endpoint fetches `SELECT * FROM bookmarks WHERE id = $1` without checking `user_id = req.user.sub`:

```javascript
// VULNERABLE: any logged-in user can delete anyone's bookmark!
await pool.query("DELETE FROM bookmarks WHERE id = $1", [bookmarkId]);

// SAFE: enforce ownership right in the SQL predicate (or check owner_id === req.user.sub)
const { rowCount } = await pool.query(
  "DELETE FROM bookmarks WHERE id = $1 AND user_id = $2",
  [bookmarkId, req.user.sub]
);
if (rowCount === 0) throw NotFoundError("Bookmark not found");
```

Even better than sequential integers (`/bookmarks/1, 2, 3`), use **UUIDv4/ULIDs** *combined* with mandatory `AND user_id = $2` ownership checks—UUIDs stop casual guessing, while SQL ownership enforcement guarantees true security.

## Watch Out: Taking `userId` From `req.body` or `req.query`

Never trust `req.body.userId` when creating or querying owned records (`POST /bookmarks` with `{"userId": "victim_99"}`). Always derive the acting user exclusively from the verified `req.user.sub` token claim.

## Key Takeaways

- **AuthN (`401`) is not AuthZ (`403`)**: Proving identity via a JWT never grants permission to access another user's resources.
- **Stop IDOR at the data layer**: Always scope queries with `AND user_id = $2` using the verified `req.user.sub` claim—never trust `req.body.userId`.
- **Layer guards cleanly**: Separate `requireAuth` (token verification) from `requireRole(...)` (RBAC) and object-level ownership checks.
- **UUIDs complement, not replace, ownership checks**: Unpredictable IDs stop guessing, but only server-side ownership enforcement prevents BOLA/IDOR.

## Related Chapters

- [09. Authentication: Sessions vs JWT](/book/rest-apis/09-authentication-sessions-jwt)
- [16. API Security & OWASP Top 10](/book/rest-apis/16-api-security-owasp)
- [17. Automated Integration Testing](/book/rest-apis/17-automated-api-testing)

## Practice

1. Audit a route `GET /v1/orders/:id` that runs `SELECT * FROM orders WHERE id = $1` and patch the IDOR flaw.
2. Write a `requireOwnerOrAdmin` check that allows either `record.user_id === req.user.sub` or `req.user.role === "admin"`.
3. Explain why switching from auto-increment IDs to UUIDs alone does *not* fix IDOR if ownership checks are missing.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Add the authenticated user's ID directly to the `WHERE` clause so another user's order can never be returned:

```javascript
app.get("/v1/orders/:id", requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, total_cents, status, created_at FROM orders WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.sub]
    );
    if (!rows[0]) throw NotFoundError("Order not found");
    res.status(200).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
export function assertOwnerOrAdmin(record, user) {
  if (!record) throw NotFoundError("Resource not found");
  if (record.user_id !== user.sub && user.role !== "admin") {
    throw ForbiddenError("You do not own this resource.");
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

UUIDs only make IDs harder to guess—they are **security through obscurity**, not access control. If a UUID leaks in a shared URL, browser history, analytics log, or public response, any authenticated attacker who obtains that UUID can still read or delete the record unless the server verifies ownership (`user_id = req.user.sub`).

</details>
