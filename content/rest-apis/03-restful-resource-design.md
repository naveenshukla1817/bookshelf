---
title: "03. RESTful Resource & Endpoint Design"
order: 3
readTime: "9 min"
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

## Practice

1. Refactor these four RPC URLs into clean REST endpoints: `POST /addCommentToPost`, `GET /fetchActiveInvoices`, `POST /archiveProject`, and `GET /getUserProfileById`.
2. Write the cursor pagination JSON envelope containing `data`, `nextCursor`, and `hasMore` for a 20-item page.
3. Explain why `OFFSET 500000` degrades PostgreSQL performance compared to `WHERE id < $cursor`.
