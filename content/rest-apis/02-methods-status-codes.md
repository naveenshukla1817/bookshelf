---
title: "02. HTTP Methods, Idempotency & Status Codes"
order: 2
readTime: "4 min"
level: "Beginner"
---

# HTTP Methods, Idempotency & Status Codes

Why is retrying a failed `POST` payment dangerous enough to double-charge a customer, whereas retrying a `PUT` or `DELETE` ten times in a row is completely safe?

## The Mental Model: Elevator Buttons vs. Coin-Operated Machines

Pressing the "Close Door" or "Floor 5" button in an elevator five times produces the exact same outcome as pressing it once—that is **idempotency**. Dropping a coin into a vending machine five times drops five snacks—that is **non-idempotent**. HTTP methods encode these guarantees so browsers, proxies, and load balancers know which requests are safe to retry.

## Safe vs. Idempotent HTTP Methods

A method is **safe** if it never mutates server state (read-only). A method is **idempotent** if executing it once or $N$ times leaves the server in the *exact same final state*.

| Method | Purpose | Safe? | Idempotent? | Typical Success Code |
| :--- | :--- | :---: | :---: | :--- |
| `GET` | Read a resource | Yes | Yes | `200 OK` |
| `POST` | Create a new resource / trigger action | No | **No** | `201 Created` |
| `PUT` | Replace an entire resource | No | Yes | `200 OK` / `204 No Content` |
| `PATCH` | Partially update specific fields | No | Usually* | `200 OK` |
| `DELETE` | Remove a resource | No | Yes | `204 No Content` |

*\*`PATCH` is idempotent for `{ "status": "archived" }`, but non-idempotent for `{ "$inc": { "views": 1 } }`.*

```javascript
// PUT replaces the entire resource at /users/42 — repeating it yields the same row
app.put("/users/:id", async (req, res) => {
  const updated = await db.replaceUser(req.params.id, req.body);
  res.status(200).json(updated);
});

// DELETE removes the resource — second call still leaves user 42 deleted
app.delete("/users/:id", async (req, res) => {
  await db.deleteUserIfExists(req.params.id);
  res.status(204).send(); // 204 MUST NOT include a response body
});
```

## Choosing the Right Status Code

Clients and monitoring tools rely on the **hundreds digit** (`2xx` success, `4xx` client mistake, `5xx` server crash) to decide whether to retry, show a form error, or page on-call engineers.

| Code | Meaning | When to Return It |
| :--- | :--- | :--- |
| `200` | OK | Successful `GET`, `PUT`, or `PATCH` with a JSON body |
| `201` | Created | `POST` created a new record (include `Location` header) |
| `204` | No Content | Successful `DELETE` or action with no response body |
| `400` | Bad Request | Malformed JSON syntax or unreadable request |
| `401` | Unauthorized | Missing, expired, or invalid authentication token |
| `403` | Forbidden | Authenticated user lacks permission for this resource |
| `404` | Not Found | Route or resource ID does not exist |
| `409` | Conflict | Duplicate email, unique constraint, or version conflict |
| `422` | Unprocessable Content | Valid JSON syntax, but fails domain validation rules |
| `500` | Internal Server Error | Unexpected bug, unhandled exception, or DB outage |

## Watch Out: Returning `200 OK` With `{ "error": "Not found" }`

Wrapping failures inside `200 OK` breaks HTTP caches, SDK error handlers, and API gateways—your uptime dashboard will report "100% healthy" while every user sees failures. Always pair error payloads with truthful `4xx` or `5xx` status codes.

## Key Takeaways

- **Safe vs. idempotent**: `GET` is both safe and idempotent; `PUT` and `DELETE` mutate state but are idempotent; `POST` is neither safe nor idempotent and must not be blindly retried.
- **Status code families carry semantics**: `2xx` signals success, `4xx` signals a client error that shouldn't be retried unchanged, and `5xx` signals a server failure.
- **Match precision to failure**: Use `401` for missing/invalid auth, `403` for insufficient permissions, `409` for state/uniqueness conflicts, and `422` for validation failures.
- **Never hide errors in `200 OK`**: Returning `{ "error": ... }` with HTTP `200` breaks caches, SDKs, and uptime monitoring.

## Related Chapters

- [01. How HTTP & Backends Work](/book/rest-apis/01-http-web-foundations)
- [06. Error Handling & Problem Details](/book/rest-apis/06-error-handling-envelopes)
- [13. Rate Limiting & Idempotency Keys](/book/rest-apis/13-rate-limiting-idempotency)

## Practice

1. Classify each operation by method and status code: registering a user with a duplicate email, deleting an existing comment, and updating only a user's bio.
2. Explain why a `204 No Content` response must never contain a JSON body like `{"ok": true}`.
3. Design a `PATCH` payload that *is* idempotent and one that *is not* idempotent.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

- **Duplicate email on registration**: `POST /v1/users` -> **`409 Conflict`** (or `422` if your API treats uniqueness as validation, though `409` is the standard state-conflict code).
- **Deleting an existing comment**: `DELETE /v1/comments/:id` -> **`204 No Content`** (or `200 OK` if returning the deleted stub).
- **Updating only a user's bio**: `PATCH /v1/users/:id` -> **`200 OK`** with the updated user representation.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

HTTP specifications (RFC 9110) forbid a message body on `204 No Content` responses. Compliant HTTP proxies, browsers, and client libraries either ignore/truncate the body or throw a protocol parse error when trying to read JSON from a `204` response.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

- **Idempotent `PATCH`**: `{ "bio": "Backend engineer" }` — applying it once or five times leaves `bio` set to `"Backend engineer"`.
- **Non-idempotent `PATCH`**: `{ "operation": "increment_credits", "amount": 10 }` — applying it five times adds `50` credits instead of `10`.

</details>
