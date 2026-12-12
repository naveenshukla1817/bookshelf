---
title: "03. RESTful Resource & Endpoint Design"
order: 3
readTime: "4 min"
level: "Beginner"
---

# RESTful Resource & Endpoint Design

Why do seasoned backend engineers wince when they see `POST /api/getAllUserOrdersById`—and why does offset pagination silently skip rows on busy feeds?

## The Mental Model: Nouns in Folders, Verbs in HTTP

REST models your API as a tree of **resources (nouns)** manipulated by **HTTP methods (verbs)**. Instead of inventing custom action names like `/createOrder` or `/deleteUser`, you address `/orders` or `/users/42` and let `POST`, `GET`, `PATCH`, and `DELETE` express the action.

## Resource Nouns vs. RPC Verbs

| Avoid (RPC-style) | Prefer (RESTful) | Meaning |
| :--- | :--- | :--- |
| `GET /getUsers` | `GET /users` | List users |
| `POST /createUser` | `POST /users` | Create a user |
| `POST /updateUserEmail` | `PATCH /users/42` | Update user 42 |
| `POST /deleteUser/42` | `DELETE /users/42` | Delete user 42 |
| `GET /getOrdersForUser?id=42` | `GET /users/42/orders` | List user 42's orders |

Keep nested routes shallow (**maximum 2 levels**). Once you reach `/users/42/orders/99/items/7`, switch to a top-level resource like `/orders/99/items` or `/order-items/7`. For rare state transitions that aren't simple CRUD, a sub-resource verb like `POST /orders/99/cancel` is clean and idiomatic.

```diagram
{
  "type": "tree",
  "title": "REST Resource URI Hierarchy",
  "caption": "Model endpoints as a shallow resource tree of plural nouns (max 2 nesting levels) rather than RPC action verbs.",
  "nodes": [
    { "id": "root", "label": "/v1", "sub": "API Root", "x": 340, "y": 36, "tone": "accent" },
    { "id": "users", "label": "/users", "sub": "Collection", "x": 170, "y": 120, "tone": "emerald" },
    { "id": "bookmarks", "label": "/bookmarks", "sub": "Collection", "x": 510, "y": 120, "tone": "emerald" },
    { "id": "user_id", "label": "/:id", "sub": "GET/PATCH/DEL", "x": 90, "y": 206, "tone": "amber" },
    { "id": "user_orders", "label": "/:id/orders", "sub": "Nested (Max 2)", "x": 250, "y": 206, "tone": "default" },
    { "id": "bm_id", "label": "/:id", "sub": "GET/PATCH/DEL", "x": 430, "y": 206, "tone": "amber" },
    { "id": "bm_tags", "label": "/:id/tags", "sub": "Sub-resource", "x": 590, "y": 206, "tone": "default" }
  ],
  "edges": [
    { "from": "root", "to": "users", "directed": true, "tone": "accent" },
    { "from": "root", "to": "bookmarks", "directed": true, "tone": "accent" },
    { "from": "users", "to": "user_id", "directed": true },
    { "from": "users", "to": "user_orders", "directed": true },
    { "from": "bookmarks", "to": "bm_id", "directed": true },
    { "from": "bookmarks", "to": "bm_tags", "directed": true }
  ]
}
```

## Filtering, Sorting & Field Selection

Use query parameters—never extra path segments—to filter and order collections:

```http
GET /bookmarks?tag=backend&status=active&sort=-created_at,title&limit=20
```

Notice the `-` prefix convention (`-created_at`) for descending order, keeping parameter parsing predictable across endpoints.

## Offset vs. Cursor Pagination

Never return an unbounded array from a list endpoint. Choose between **offset** and **cursor** pagination based on data churn:

| Strategy | Query Shape | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **Offset** | `?page=3&limit=20` | Easy "Jump to Page 5" UI | Slow at deep offsets (`OFFSET 100000`); duplicates/skips if new rows arrive |
| **Cursor** | `?cursor=bm_849&limit=20` | $O(1)$ indexed lookup; zero skipped rows | Cannot jump directly to arbitrary page numbers |

```sql
-- Cursor (keyset) pagination: fast and stable even as new rows are inserted
SELECT id, url, created_at
FROM bookmarks
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 21; -- Fetch limit + 1 to detect whether hasNextPage is true
```

Fetching `limit + 1` rows and returning `20` items lets you set `hasMore: rows.length > limit` without running a slow `COUNT(*)` query on every page.

## Watch Out: Singular vs. Plural Mixing

Mixing `/user/42` and `/users` forces every frontend developer to guess endpoint names. Pick **plural nouns everywhere** (`/users`, `/orders`, `/bookmarks`), use lowercase `kebab-case` for multi-word resources (`/webhook-deliveries`), and stick to it consistently.

## Key Takeaways

- **Nouns in paths, verbs in HTTP**: Address plural resource collections (`/users`, `/bookmarks`) and let `GET`, `POST`, `PATCH`, and `DELETE` convey the operation.
- **Cap nesting at two levels**: Deep chains like `/users/42/orders/99/items/7` become brittle; promote sub-collections to top-level resources.
- **Use query parameters for views**: Filtering (`?tag=backend`), sorting (`?sort=-created_at`), and pagination belong in query strings, not path segments.
- **Prefer cursor pagination for live feeds**: Keyset (`WHERE (created_at, id) < ($1, $2)`) stays $O(1)$ at any depth and prevents skipped/duplicated rows.

## Related Chapters

- [02. HTTP Methods, Idempotency & Status Codes](/book/rest-apis/02-methods-status-codes)
- [08. Database Persistence & Query Patterns](/book/rest-apis/08-database-repositories)
- [15. API Versioning & OpenAPI Docs](/book/rest-apis/15-versioning-openapi)

## Practice

1. Refactor these four RPC URLs into clean REST endpoints: `POST /addCommentToPost`, `GET /fetchActiveInvoices`, `POST /archiveProject`, and `GET /getUserProfileById`.
2. Write the cursor pagination JSON envelope containing `data`, `nextCursor`, and `hasMore` for a 20-item page.
3. Explain why `OFFSET 500000` degrades PostgreSQL performance compared to `WHERE id < $cursor`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

- `POST /addCommentToPost` -> `POST /posts/:postId/comments`
- `GET /fetchActiveInvoices` -> `GET /invoices?status=active`
- `POST /archiveProject` -> `PATCH /projects/:id` (with `{"status": "archived"}`) or `POST /projects/:id/archive` for an explicit state-transition action
- `GET /getUserProfileById` -> `GET /users/:id`

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Fetch `limit + 1` rows (21 rows). If 21 rows come back, trim to 20, set `hasMore: true`, and encode the 20th item's keyset as `nextCursor`:

```json
{
  "data": [
    { "id": "bm_849", "url": "https://nodejs.org", "created_at": "2026-03-01T12:00:00Z" }
  ],
  "nextCursor": "bm_830",
  "hasMore": true
}
```

When `rows.length <= 20`, return `"nextCursor": null` and `"hasMore": false`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`OFFSET 500000` forces PostgreSQL to scan and sort 500,020 matching rows only to discard the first 500,000 before returning 20. By contrast, `WHERE id < $cursor ORDER BY id DESC LIMIT 20` uses the B-tree index to jump straight to `$cursor` in $O(\log N)$ time and read just 20 rows.

</details>
