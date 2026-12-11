---
title: "05. Request Validation & Input Contracts"
order: 5
readTime: "9 min"
level: "Beginner"
---

# Request Validation & Input Contracts

What happens when a client sends `{"price": "free", "role": "admin"}` to a checkout endpoint that only expected `{"price": 29.99}`—and your code trusts `req.body` blindly?

## The Mental Model: Bouncer at the Door

Never let raw JSON walk directly into your business logic or database. Treat `req.body`, `req.query`, and `req.params` as **untrusted strings and arbitrary objects** until a strict schema validator inspects every field, rejects unknown keys, and hands your controller a guaranteed, typed object.

## Schema Validation With Zod

With **Zod** (or Pydantic in Python), one schema serves as both runtime validator and API contract:

```javascript
import { z } from "zod";

export const CreateBookmarkSchema = z
  .object({
    url: z.string().trim().url("Must be a valid http/https URL").max(2048),
    title: z.string().trim().min(1, "Title is required").max(120),
    tags: z.array(z.string().trim().min(1).max(24)).max(10).default([]),
  })
  .strict(); // Rejects unknown fields like {"isAdmin": true}
```

Notice `.strict()`: by default, Zod strips extra keys silently, whereas `.strict()` rejects unexpected fields outright—catching typos (`titl` vs `title`) and suspicious privilege-escalation attempts early.

## Writing Reusable Validation Middleware

Instead of repeating `safeParse` in 40 controllers, create a reusable middleware that validates `body`, `params`, or `query` and returns structured `422` field errors:

```javascript
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      return res.status(422).json({
        type: "https://api.example.com/errors/validation",
        title: "Validation failed",
        status: 422,
        errors,
      });
    }
    req.validatedBody = result.data; // Clean, coerced, safe data
    next();
  };
}
```

## `400 Bad Request` vs. `422 Unprocessable Content`

| Status | When to Return | Example |
| :--- | :--- | :--- |
| `400` | Syntax or transport failure | Broken JSON (`{"url": `), invalid UTF-8, missing `Content-Type` |
| `422` | Well-formed JSON failing schema/domain rules | `url: "not-a-url"`, `tags` exceeds 10 items, `age: -5` |

## Watch Out: Trusting `req.params` & Query Strings

Route params like `/users/:id` and query parameters like `?limit=50` always arrive as **strings** (or arrays of strings if someone sends `?limit=10&limit=20`). Always validate `req.params` (e.g., `z.string().uuid()`) and coerce query numbers with `z.coerce.number().int().min(1).max(100)` so `?limit=9999999` cannot dump your entire table.

## Practice

1. Write a Zod `.strict()` schema for `PATCH /v1/bookmarks/:id` where `url`, `title`, and `tags` are all optional, but at least one field must be present (`.refine()`).
2. Add a query validation schema enforcing `limit` between `1` and `100` (default `20`) and `sort` restricted to `"created_at"` or `"-created_at"`.
3. Test what Express returns when you send malformed JSON (`{bad`) vs. valid JSON with an invalid email (`{"email": "nope"}`).
