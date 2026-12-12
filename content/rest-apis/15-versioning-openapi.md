---
title: "15. API Versioning & OpenAPI Docs"
order: 15
readTime: "5 min"
level: "Advanced"
---

# API Versioning & OpenAPI Docs

How do you rename a JSON field or tighten validation in production without breaking 50,000 mobile app users who haven't updated since last year?

## The Mental Model: Expanding a Bridge Before Demolishing the Old Lane

Every public response field is a contract with clients you cannot force-upgrade overnight. You avoid breaking clients by making **additive, backward-compatible changes** whenever possible—and opening a new versioned lane (`/v2/`) only when a breaking change is unavoidable, while publishing a machine-readable **OpenAPI** blueprint.

## URL Versioning vs. Header Versioning

| Strategy | Example | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **URL Path** | `GET /v1/bookmarks` | Visible in logs, curl, browser bar; easy routing | URL changes across major versions |
| **Header / Media Type** | `Accept: application/vnd.api.v2+json` | Clean canonical URLs | Harder to test in browser; easy to forget in proxies |

Most developer-first APIs (Stripe, GitHub, Twilio) favor **URL major versioning** (`/v1/`, `/v2/`) for clarity—or Stripe-style date headers—and keep **only 1–2 active major versions** supported.

## Backward-Compatible vs. Breaking Changes

| Safe (No New Version Needed) | Breaking (Requires `/v2/` or Deprecation) |
| :--- | :--- |
| Adding an optional response property | Renaming or removing a response property |
| Adding an optional request field (with default) | Making an optional request field required |
| Adding a new endpoint | Changing a field's type (`"42"` -> `42`) |
| Adding a new enum value (if clients handle unknowns) | Tightening validation on existing valid inputs |

When deprecating `/v1/legacy`, attach standard **`Deprecation`** and **`Sunset`** headers (`Sunset: Wed, 01 Jul 2027 00:00:00 GMT`) so automated client monitors warn teams months before shutdown.

## Describing Your Contract With OpenAPI 3.1

An **OpenAPI** YAML/JSON spec powers interactive Swagger UI / Scalar docs, generates TypeScript/Python client SDKs, and keeps docs in sync with code:

```yaml
openapi: 3.1.0
info:
  title: CodeShelf Bookmarks API
  version: 1.0.0
paths:
  /v1/bookmarks:
    get:
      summary: List bookmarks for the authenticated user
      security: [{ bearerAuth: [] }]
      parameters:
        - in: query
          name: limit
          schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
      responses:
        "200":
          description: Paginated bookmark list
```

Libraries like `zod-to-openapi` (Node) or FastAPI's built-in `/openapi.json` generate this spec straight from your Zod/Pydantic schemas so documentation never drifts out of date.

## Watch Out: Hand-Editing Docs Separate From Code

Markdown docs written in a wiki fall out of sync within two sprints. Generate your OpenAPI spec from your **validation schemas** (single source of truth) and fail CI if the generated spec changes unexpectedly without a version bump.

## Key Takeaways

- **Prefer additive, backward-compatible evolution**: Add optional fields or new endpoints instead of breaking existing response shapes.
- **Use explicit URL major versions (`/v1/`, `/v2/`)**: Reserve new versions for unavoidable breaking changes and advertise retirement dates with `Deprecation` and `Sunset` headers.
- **Generate OpenAPI 3.1 from validation schemas**: Use `zod-to-openapi` or FastAPI so schemas, validation, Swagger UI, and SDKs share a single source of truth.
- **Catch accidental breaks in CI**: Diff the generated OpenAPI spec in pull requests to catch unintended contract changes before deployment.

## Related Chapters

- [03. RESTful Resource & Endpoint Design](/book/rest-apis/03-restful-resource-design)
- [05. Request Validation & Input Contracts](/book/rest-apis/05-validation-sanitization)
- [Capstone: Typed API Client (TypeScript)](/book/typescript/22-capstone-typed-api-client)

## Practice

1. Classify each change as breaking or non-breaking: renaming `fullName` to `name`, adding `createdAt` to responses, changing `id` from integer to UUID string, and adding an optional `?tag=` filter.
2. Write an OpenAPI 3.1 path block for `POST /v1/bookmarks` documenting `201`, `401`, and `422` responses.
3. Add a middleware that sets `Deprecation: true` and `Sunset` headers on all `/v1/old-route` responses.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

- Renaming `fullName` to `name`: **Breaking** (existing clients reading `fullName` receive `undefined`).
- Adding `createdAt` to responses: **Non-breaking** (additive).
- Changing `id` from integer to UUID string: **Breaking** (type change breaks typed parsers/schemas).
- Adding an optional `?tag=` filter: **Non-breaking** (existing callers without `?tag=` behave identically).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```yaml
paths:
  /v1/bookmarks:
    post:
      summary: Create a bookmark
      security: [{ bearerAuth: [] }]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [url, title]
              properties:
                url: { type: string, format: uri }
                title: { type: string, maxLength: 120 }
      responses:
        "201": { description: Bookmark created }
        "401": { description: Missing or invalid bearer token }
        "422": { description: Validation error (application/problem+json) }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
export function deprecateRoute(sunsetHttpDate) {
  return (_req, res, next) => {
    res.setHeader("Deprecation", "true");
    res.setHeader("Sunset", sunsetHttpDate);
    next();
  };
}

app.use("/v1/old-route", deprecateRoute("Wed, 01 Jul 2027 00:00:00 GMT"), oldRouter);
```

</details>
