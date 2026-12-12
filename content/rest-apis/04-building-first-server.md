---
title: "04. Building Your First API Server"
order: 4
readTime: "4 min"
level: "Beginner"
---

# Building Your First API Server

How do you prevent a 50-line Express or FastAPI prototype from turning into a 1,500-line tangle of SQL queries inside route handlers?

## The Mental Model: Receptionist, Manager, and Vault

A maintainable backend separates every request into three layers:
1. **Routes / Controllers (Receptionist)**: Parse HTTP params/body, call a service, and format the HTTP status code. Zero SQL here.
2. **Services (Manager)**: Enforce business rules (e.g., "cannot bookmark the same URL twice"). Zero `req` or `res` objects here.
3. **Repositories (Vault)**: Talk to the database and return plain domain objects.

## Structuring Express (Node.js) Cleanly

Keep `app.js` focused on wiring middleware and routers, while `server.js` binds the port—this makes automated testing effortless later.

```javascript
// src/routes/bookmarks.routes.js
import { Router } from "express";
import * as bookmarkService from "../services/bookmarks.service.js";

export const bookmarksRouter = Router();

bookmarksRouter.get("/", async (req, res, next) => {
  try {
    const items = await bookmarkService.listBookmarks({ tag: req.query.tag });
    res.status(200).json({ data: items });
  } catch (err) {
    next(err); // Forward to centralized error handler
  }
});

bookmarksRouter.post("/", async (req, res, next) => {
  try {
    const created = await bookmarkService.createBookmark(req.body);
    res.status(201).location(`/v1/bookmarks/${created.id}`).json({ data: created });
  } catch (err) {
    next(err);
  }
});
```

Wire the router into `app.js` with JSON parsing enabled:

```javascript
// src/app.js
import express from "express";
import { bookmarksRouter } from "./routes/bookmarks.routes.js";

export function createApp() {
  const app = express();
  app.use(express.json({ limit: "100kb" })); // Cap body size to block payload bombs
  app.use("/v1/bookmarks", bookmarksRouter);
  return app;
}
```

## The FastAPI (Python) Equivalent

Notice how identical the layered architecture looks in Python's **FastAPI**, which swaps `express.Router` for `APIRouter` and adds automatic Pydantic serialization:

```python
from fastapi import APIRouter, status
from app.services import bookmark_service
from app.schemas import BookmarkCreate, BookmarkOut

router = APIRouter(prefix="/v1/bookmarks", tags=["bookmarks"])

@router.post("", response_model=BookmarkOut, status_code=status.HTTP_201_CREATED)
async def create_bookmark(payload: BookmarkCreate):
    return await bookmark_service.create_bookmark(payload)
```

## Watch Out: Unhandled Async Rejections & Unbounded Bodies

In Express 4, throwing inside an `async` route handler without `try/catch` (or Express 5's native async support) hangs the request forever until the client times out. Likewise, calling `express.json()` without a `limit` lets an attacker POST a 500 MB JSON blob and crash Node with an out-of-memory error.

## Key Takeaways

- **Three-layer separation**: Keep HTTP parsing in routes/controllers, business rules in services, and SQL queries in repositories so each layer stays small and testable.
- **Split `createApp()` from `server.js`**: Exporting an unstarted Express `app` lets Supertest bind ephemeral ports during tests without port conflicts.
- **Always forward async errors**: Wrap `async` handlers in `try/catch` (in Express 4) and pass errors to `next(err)` so requests never hang on unhandled rejections.
- **Cap JSON body size**: Pass `{ limit: "100kb" }` to `express.json()` to block memory-exhaustion payload bombs.

## Related Chapters

- [05. Request Validation & Input Contracts](/book/rest-apis/05-validation-sanitization)
- [06. Error Handling & Problem Details](/book/rest-apis/06-error-handling-envelopes)
- [17. Automated Integration Testing](/book/rest-apis/17-automated-api-testing)

## Practice

1. Separate a single-file Express route that queries an in-memory `Map` into `routes/tasks.routes.js` and `services/tasks.service.js`.
2. Add a `GET /v1/bookmarks/:id` handler that returns `404` when the service returns `null`.
3. Explain why keeping `createApp()` separate from `app.listen(3000)` helps when running tests.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Keep `Map` storage and business rules in the service, and keep HTTP status codes in the router:

```javascript
// services/tasks.service.js
const tasks = new Map();
export function listTasks() {
  return [...tasks.values()];
}

// routes/tasks.routes.js
import { Router } from "express";
import * as taskService from "../services/tasks.service.js";

export const tasksRouter = Router();
tasksRouter.get("/", (_req, res) => {
  res.status(200).json({ data: taskService.listTasks() });
});
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
bookmarksRouter.get("/:id", async (req, res, next) => {
  try {
    const bookmark = await bookmarkService.getById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ title: "Not Found", status: 404 });
    }
    res.status(200).json({ data: bookmark });
  } catch (err) {
    next(err);
  }
});
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If importing `app.js` immediately calls `app.listen(3000)`, parallel test files collide with `EADDRINUSE` and leave open server sockets that hang the test runner. Separating `createApp()` lets Supertest pass the Express instance directly and spin up isolated ephemeral ports per test suite.

</details>
