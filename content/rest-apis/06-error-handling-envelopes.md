---
title: "06. Error Handling & Problem Details"
order: 6
readTime: "9 min"
level: "Beginner"
---

# Error Handling & Problem Details

Why do half the endpoints in a growing codebase return `{"error": "..."}` while the other half return `{"message": "..."}` or raw HTML stack traces when a database query crashes?

## The Mental Model: One Exit Gate for Every Failure

Instead of formatting JSON error responses inside every `try/catch`, services should **throw typed domain errors** (`NotFoundError`, `ConflictError`). A single centralized error-handling middleware catches every thrown error at the end of the pipeline, logs the real cause internally, and sends clients a uniform RFC 9457 envelope.

## Defining Typed Operational Errors

Separate **operational errors** (expected client/domain failures like "email already exists") from **programmer bugs** (undefined property, crashed DB pool):

```javascript
// src/errors/AppError.js
export class AppError extends Error {
  constructor({ status, type, title, detail, errors }) {
    super(detail || title);
    this.status = status;
    this.type = type;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
    this.isOperational = true;
  }
}

export const NotFoundError = (detail = "Resource not found") =>
  new AppError({ status: 404, type: "urn:error:not-found", title: "Not Found", detail });

export const ConflictError = (detail = "Resource conflict") =>
  new AppError({ status: 409, type: "urn:error:conflict", title: "Conflict", detail });
```

## RFC 9457 `application/problem+json`

RFC 9457 (superseding RFC 7807) standardizes HTTP error payloads with `Content-Type: application/problem+json`:

```json
{
  "type": "https://api.example.com/errors/conflict",
  "title": "Conflict",
  "status": 409,
  "detail": "A bookmark for https://developer.mozilla.org already exists.",
  "instance": "/v1/bookmarks",
  "requestId": "req_9a8f12c4"
}
```

## Centralized Error Middleware

Register your 4-argument error handler **after** all routes and a `404` catch-all:

```javascript
// src/middleware/errorHandler.js
import { AppError } from "../errors/AppError.js";

export function errorHandler(err, req, res, _next) {
  // Handle malformed JSON body from express.json()
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .type("application/problem+json")
      .json({ title: "Malformed JSON", status: 400, detail: "Request body is invalid JSON." });
  }

  if (err instanceof AppError && err.isOperational) {
    return res.status(err.status).type("application/problem+json").json({
      type: err.type,
      title: err.title,
      status: err.status,
      detail: err.detail,
      requestId: req.id,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  // Unexpected bug: log full stack internally, return generic 500 to client
  req.log?.error({ err, requestId: req.id }, "Unhandled server error");
  return res.status(500).type("application/problem+json").json({
    type: "urn:error:internal",
    title: "Internal Server Error",
    status: 500,
    detail: "An unexpected error occurred.",
    requestId: req.id,
  });
}
```

## Watch Out: Leaking Stack Traces & SQL Strings

Returning `err.stack` or Postgres errors like `duplicate key value violates unique constraint "users_email_key"` leaks your file paths, library versions, and database schema to attackers. Log the raw error internally with a `requestId` so support can look it up, while keeping the HTTP response clean and generic for `500`s.

## Practice

1. Create a `ForbiddenError` helper (`403`) extending `AppError` and throw it from a mock service function.
2. Add a catch-all middleware before `errorHandler` that turns unmatched routes into an RFC 9457 `404` response instead of Express's default `Cannot GET /...` HTML.
3. Verify that throwing `new Error("DB password invalid")` returns status `500` with zero stack trace in the JSON body.
