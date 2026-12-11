---
title: "01. What Are Databases & Setup"
order: 1
readTime: "6 min"
level: "Beginner"
---

# What Are Databases & Setup

Why does a spreadsheet feel effortless at 200 rows—and turn into silent data corruption, broken formulas, and agonizing lag the moment two teammates edit it at 200,000 rows?

## The Mental Model: Filing Cabinet vs. Air-Traffic Control

A spreadsheet is like a shared whiteboard: anyone can type `"twenty"` into a price column, duplicate a customer row with a slightly different spelling, or accidentally overwrite a formula. A **relational database management system (RDBMS)** is air-traffic control. It enforces strict schemas (rules about what goes where), handles thousands of concurrent readers and writers safely, and locates one record out of ten million in milliseconds.

Data lives in **tables** (like `customers` or `orders`), organized into **columns** (fixed attributes with strict types) and **rows** (individual records). Instead of cramming everything into one giant sheet, related tables link together via keys—preventing duplicated addresses or mismatched totals.

| Feature | Spreadsheet (Excel/Sheets) | Relational Database (SQLite/PostgreSQL) |
|---|---|---|
| Scale limit | Slows down around ~100k rows | Handles millions to billions of rows |
| Data integrity | Any cell can hold any type | Column types and constraints enforced |
| Concurrency | Last-writer-wins or lockouts | Safe ACID transactions for many users |
| Querying | Manual filters and `VLOOKUP` | Declarative SQL across linked tables |

## SQLite vs. PostgreSQL: Two Engines, One Language

SQL (**Structured Query Language**) is the standard language for talking to relational databases. You can practice on two industry-standard engines:

- **SQLite** stores an entire database in a single `.db` file on disk—zero server setup, ideal for learning, mobile apps, and local prototypes.
- **PostgreSQL** runs as a dedicated client-server database—the gold standard for production web apps, analytics, and high-concurrency workloads.

```bash
# 1. Start an interactive SQLite database (creates shop.db if missing)
sqlite3 shop.db

# 2. Or check/connect to PostgreSQL from your terminal
psql --version
psql -U postgres -d postgres
```

## Your First Live Query

Once inside `sqlite3` or `psql`, you can ask the database engine to evaluate expressions or inspect version metadata immediately.

```sql
-- Ask the database to compute and label values
SELECT 'Hello, SQL!' AS greeting, 42 * 2 AS answer;

-- Check SQLite version (use SELECT version(); in PostgreSQL)
SELECT sqlite_version();
```

In `sqlite3`, turn on readable column headers and box formatting once per session:

```sql
.headers on
.mode box
```

## Watch Out: Missing Semicolons in the Shell

In `sqlite3` and `psql`, pressing `Enter` without ending your statement in `;` makes the prompt switch to `...>` because the shell thinks you are still typing a multi-line query. Type `;` and press `Enter` to execute it—or `\q` in `psql` (`.quit` in `sqlite3`) to exit cleanly.

## Practice

1. Install or open `sqlite3` in your terminal, create a `practice.db` file, and run `.headers on` and `.mode box`.
2. Run a `SELECT` query that outputs your name, today's year, and the result of `365 * 24` with meaningful `AS` column aliases.
3. Intentionally omit the `;` on a query to see the continuation prompt (`...>`), then finish it with `;` and exit cleanly with `.quit`.
