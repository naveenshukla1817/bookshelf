---
title: "19. Security & Application Integration"
order: 19
readTime: "8 min"
level: "Advanced"
---

# Security & Application Integration

How does typing `' OR '1'='1` into a login box dump an entire user database—and why does one tiny syntax change make SQL injection mathematically impossible?

## The Mental Model: Code vs. Data Must Never Mix

When you build SQL with string concatenation (`f"SELECT * FROM users WHERE email = '{email}'"`), the database cannot tell where your SQL command ends and where user input begins. An attacker's quotes break out of the string and rewrite the query's syntax tree. **Parameterized queries** send the SQL template and the user values in **separate channels**—the database compiles the query plan first and treats `$1` / `?` strictly as literal data, never executable SQL.

## Vulnerable Concatenation vs. Parameterized Queries

```python
# DANGEROUS: attacker sets email = "x' OR '1'='1" -> returns ALL users!
cursor.execute(f"SELECT id, role FROM users WHERE email = '{email}'")

# SAFE (SQLite `?` / PostgreSQL `$1` or `%s`): parameters are NEVER parsed as SQL
cursor.execute(
    "SELECT id, role FROM users WHERE email = ?",
    (email,)
)
```

Even in JavaScript (`pg` / PostgreSQL):

```javascript
// Safe parameterized query using $1 placeholder
const { rows } = await pool.query(
  "SELECT id, full_name FROM customers WHERE country = $1 AND is_active = $2",
  [country, true]
);
```

## Connection Pooling & Least Privilege

Opening a fresh TCP + TLS + authentication handshake to PostgreSQL on every HTTP request wastes ~20–50 ms and exhausts `max_connections` under load. Applications keep a **connection pool** (e.g., `pg.Pool`, SQLAlchemy pool, or PgBouncer) that reuses warm connections across requests.

Follow **least privilege** for app credentials: your web app's DB role should have `SELECT, INSERT, UPDATE, DELETE` on application tables—never `SUPERUSER` or `DROP TABLE` permissions!

## ORMs vs. Raw SQL (When to Use Which)

| Approach | Strengths | Weaknesses |
|---|---|---|
| **ORM** (Prisma, SQLAlchemy, Drizzle) | Type safety, fast CRUD, built-in parameterization | Can generate slow `N+1` queries or hide joins |
| **Raw SQL / Query Builder** | Full control over CTEs, window functions, `FOR UPDATE` | Requires manual DTO mapping & testing |

Most senior teams use an ORM or typed query builder for standard CRUD, and drop to parameterized raw SQL for complex reporting, CTEs, and performance-critical paths.

## Watch Out: Parameterizing Column or Table Names

Placeholders (`$1`, `?`) only work for **values**, not identifiers like `ORDER BY $1`! If you allow user-chosen sorting (`sort=price`), validate it against a strict allowlist map in code (`ALLOWED_SORTS = {"price": "price", "newest": "created_at"}`) before interpolating the trusted constant.

## Practice

1. Spot the SQL injection vulnerability in `f"DELETE FROM posts WHERE id = {post_id} AND author_id = {user_id}"` and rewrite it using parameterized placeholders.
2. Implement a strict allowlist function in Python or JavaScript for dynamic `ORDER BY` column + direction (`ASC`/`DESC`) sorting.
3. Explain why an `N+1` query loop inside an ORM hurts latency and how a single `JOIN` or `WHERE id = ANY($1)` fixes it.
