---
title: "20. Databases & HTTP APIs"
order: 20
readTime: "12 min"
level: "Advanced"
---

# Databases & HTTP APIs

Why can formatting an SQL string with an f-string let a stranger delete your entire database—and why should every HTTP request in production carry an explicit `timeout`?

## The Mental Model: Persistence & Network Boundaries

Real Python applications rarely keep state only in memory. They persist structured records locally with **`sqlite3`** (zero-setup relational SQL built into Python) and talk to external services over **JSON REST APIs** using `httpx` or `requests`.

| Layer | Library | Core Safety Rule |
| :--- | :--- | :--- |
| Local SQL DB | `sqlite3` (stdlib) | Always use `?` placeholders; commit via context manager |
| HTTP Client | `httpx` / `requests` | Always set `timeout=` and call `raise_for_status()` |
| Payload Format | JSON | Validate keys/types before trusting external data |

## Parameterized SQL with `sqlite3`

Never interpolate user values into SQL strings. Pass `?` placeholders as a tuple so the SQLite driver escapes values safely:

```python
import sqlite3

with sqlite3.connect("books.db") as conn:
    conn.row_factory = sqlite3.Row  # access columns by name!
    conn.execute(
        "CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY, title TEXT, rating REAL)"
    )
    conn.execute("INSERT INTO books (title, rating) VALUES (?, ?)", ("Clean Code", 4.8))

    rows = conn.execute("SELECT title, rating FROM books WHERE rating >= ?", (4.5,)).fetchall()
    for row in rows:
        print(row["title"], row["rating"])
```

The `with sqlite3.connect(...) as conn:` block automatically commits on success and rolls back on exception (remember to call `conn.close()` or wrap with `contextlib.closing` when done).

## Calling JSON REST APIs with `httpx`

`httpx` offers a clean `requests`-compatible API **plus** native `async` support:

```python
import httpx

try:
    with httpx.Client(timeout=5.0) as client:
        resp = client.get("https://api.github.com/repos/python/cpython")
        resp.raise_for_status()  # turns 4xx/5xx into an exception!
        data = resp.json()
        print(data["full_name"], "stars:", data["stargazers_count"])
except httpx.HTTPError as err:
    print("API request failed:", err)
```

For `POST` requests, pass `json={"name": "Ada"}` so `httpx` serializes the body and sets `Content-Type: application/json` automatically.

## Watch Out: Missing `timeout` and SQL Injection

Calling `requests.get(url)` without `timeout=` can hang your worker **forever** if a remote server stalls. Equally dangerous: `conn.execute(f"SELECT * FROM users WHERE name = '{user}'")` allows SQL injection (`' OR '1'='1`). Always pass `(user,)` as parameters!

## Practice

1. Create an in-memory SQLite database (`":memory:"`) with a `tasks(id, title, done)` table, insert 2 tasks with `?` placeholders, and query incomplete tasks.
2. Fetch a public JSON endpoint (e.g., `https://httpbin.org/json`) using `httpx.get(..., timeout=5.0)` and check `resp.raise_for_status()`.
3. Test what happens when you pass `"'; DROP TABLE tasks; --"` into a parameterized `?` query versus why string interpolation would fail dangerously.
