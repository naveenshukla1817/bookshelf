---
title: "21. Error Handling & Branded Types"
order: 21
readTime: "4 min"
level: "Advanced"
---

# Error Handling & Branded Types

Why can someone accidentally pass a `bookId` into `deleteUser(userId)` when both are `string`, and why does TypeScript refuse to let you read `err.message` inside a `catch` block?

## The Mental Model: Explicit Failures & Unforgeable ID Badges

In JavaScript, **anything** can be thrown (`throw "oops"`), so strict TypeScript types `catch (err)` as `unknown`. Meanwhile, **structural typing** treats every `string` identically—unless you attach an invisible compile-time "brand" so a `UserId` can never impersonate a `BookId`.

## `unknown` in `catch` & the `Result<T, E>` Pattern

Always narrow `err` inside `catch`—or return a discriminated **`Result<T, E>`** union so callers are *forced* by the compiler to handle failure cases:

```typescript
// Helper for narrowing unknown catch errors
function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Unknown error occurred";
}

// Discriminated union Result<T, E> — errors are values, not invisible throws!
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function parsePort(raw: string): Result<number, string> {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    return { ok: false, error: `Invalid port: ${raw}` };
  }
  return { ok: true, value: num };
}

const port = parsePort("8080");
if (port.ok) {
  console.log("Listening on", port.value); // TypeScript knows .value exists!
} else {
  console.error(port.error);               // TypeScript knows .error exists!
}
```

## Nominal / Branded Types (`UserId` vs `BookId`)

Intersect a primitive with a phantom `unique symbol` brand to create nominal safety with zero runtime overhead:

```typescript
declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };

type UserId = Brand<string, "UserId">;
type BookId = Brand<string, "BookId">;

const toUserId = (id: string): UserId => id as UserId;
const toBookId = (id: string): BookId => id as BookId;

function deleteUser(id: UserId): void {
  console.log("Deleting user", id);
}

const uid = toUserId("usr_1");
const bid = toBookId("bk_9");

deleteUser(uid); // OK!
// deleteUser(bid); // Compile error: Type 'BookId' is not assignable to 'UserId'!
```

| Pattern | Runtime Cost | Problem Solved |
| :--- | :---: | :--- |
| `catch (err: unknown)` | Zero | Stops `err.message` crashes on non-Errors |
| `Result<T, E>` union | Tiny object | Makes failure paths explicit in function signatures |
| `Brand<string, "UserId">` | **Zero** | Stops swapping `UserId`, `OrderId`, `BookId` |

## Watch Out: Overusing `throw` for Expected Business Errors

`throw` is invisible in a function's return type (`parsePort(raw: string): number` hides that it can fail!). Use `Result<T, E>` for expected validation, network, and domain failures, and reserve `throw` for truly unrecoverable bugs.

## Key Takeaways

- Treat `catch (err)` as `unknown` and narrow with `err instanceof Error` before reading `.message`.
- Model recoverable domain and network failures with a discriminated `Result<T, E>` union so callers cannot ignore errors.
- Attach a phantom `unique symbol` brand (`Brand<string, "UserId">`) to prevent structurally identical IDs from being mixed up at zero runtime cost.

## Related Chapters

- [06. Type Narrowing & Discriminated Unions](/book/typescript/06-narrowing-type-guards)
- [16. Async TypeScript & Typed Fetch](/book/typescript/16-async-typed-fetch)
- [22. Capstone: Type-Safe Book & Task Client](/book/typescript/22-capstone-typed-api-client)

## Practice

1. Write an `async function safeJsonParse<T>(raw: string): Promise<Result<unknown, string>>` (or synchronous `Result<unknown, string>`) using `try/catch` and `getErrorMessage`.
2. Create branded types `Cents = Brand<number, "Cents">` and `Dollars = Brand<number, "Dollars">` with a `dollarsToCents(d: Dollars): Cents` converter.
3. Verify `tsc` rejects passing a raw `"123"` string or a `BookId` into a function expecting `UserId`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
function safeJsonParse(raw: string): Result<unknown, string> {
  try {
    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch (err: unknown) {
    return { ok: false, error: getErrorMessage(err) };
  }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
type Cents = Brand<number, "Cents">;
type Dollars = Brand<number, "Dollars">;

const asDollars = (n: number): Dollars => n as Dollars;

function dollarsToCents(d: Dollars): Cents {
  return Math.round(d * 100) as Cents;
}

const total = dollarsToCents(asDollars(12.99)); // 1299 as Cents
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
function lookupUser(id: UserId): string {
  return `User ${id}`;
}

// lookupUser("123"); // TS2345: Argument of type 'string' is not assignable to parameter of type 'UserId'.
// lookupUser(bid);   // TS2345: Argument of type 'BookId' is not assignable to parameter of type 'UserId'.
```

</details>
