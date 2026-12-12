---
title: "02. Type Inference & Basic Types"
order: 2
readTime: "4 min"
level: "Beginner"
---

# Type Inference & Basic Types

If TypeScript already knows that `const score = 10` is a `number`, why do beginners waste time typing `const score: number = 10`—and when does TypeScript actually need your help?

## The Mental Model: Smart Detective vs Explicit Signpost

TypeScript's **type inference** acts like a detective: if you initialize a variable immediately, `tsc` deduces its type from the value. You only need explicit type annotations (`: type`) as signposts when a variable starts uninitialized, in function parameters, or when you want to enforce a specific contract.

## Primitives & Inference in Action

TypeScript's core primitives mirror JavaScript: `string`, `number`, and `boolean`.

```typescript
// Inferred automatically — clean and idiomatic!
let username = "linus";     // inferred: string
let retries = 3;            // inferred: number
let isActive = true;        // inferred: boolean

// Explicit annotation needed when declared before assignment
let statusMessage: string;
statusMessage = "Connected";
```

Notice that `const` narrows further into literal types (`const role = "admin"` has type `"admin"`, not `string`), whereas `let` widens to the general primitive (`string`).

## `any` vs `unknown`, Plus `void` and `never`

Not every value fits cleanly into a primitive. TypeScript provides special top and bottom types for escape hatches, missing values, and impossible states:

| Type | Meaning | Safe to Use Directly? | Typical Use Case |
| :--- | :--- | :--- | :--- |
| `any` | Disables type checking completely | No (unsafe) | Temporary migration escape hatch |
| `unknown` | Anything could be inside; must narrow first | **Yes** | `JSON.parse`, `catch (err)`, API payloads |
| `void` | Function returns no meaningful value | Yes | Logging, event handlers, side effects |
| `never` | Function never finishes normally | Yes | Always throws, infinite loops, exhaustive checks |

```typescript
function parsePayload(raw: string): unknown {
  return JSON.parse(raw);
}

const data = parsePayload('{"count": 5}');
// data.count; // Error: 'data' is of type 'unknown'

if (typeof data === "object" && data !== null && "count" in data) {
  console.log(data.count); // Narrowed safely!
}

function logEvent(msg: string): void {
  console.log("[EVENT]", msg);
}

function crash(reason: string): never {
  throw new Error(reason);
}
```

## Watch Out: Implicit `any` Silences Your Safety Net

If you write `function double(x)` without a parameter type and `noImplicitAny` is off, `x` silently becomes `any`—letting `double("hello")` pass without warning. Always enable `"strict": true` in `tsconfig.json` and reach for `unknown` instead of `any` whenever a shape is uncertain.

## Key Takeaways

- Let TypeScript infer initialized variables; reserve explicit `: Type` annotations for uninitialized variables, parameters, and public contracts.
- `const` narrows primitives to literal types (`"admin"`), whereas `let` widens them (`string`).
- Prefer `unknown` over `any` for untrusted data because `unknown` forces narrowing before property access.
- Use `void` when a function's return value is ignored and `never` for functions that always throw or loop forever.

## Related Chapters

- [01. Setup, tsc & Why TypeScript Exists](/book/typescript/01-setup-tsc)
- [06. Type Narrowing & Discriminated Unions](/book/typescript/06-narrowing-type-guards)
- [18. Strict tsconfig.json Mastery](/book/typescript/18-tsconfig-strictness)

## Practice

1. Declare three `let` variables using inference and one uninitialized variable with an explicit `: boolean` annotation; verify that assigning the wrong type fails compilation.
2. Write a function `shout(input: unknown): string` that safely checks `typeof input === "string"` before calling `.toUpperCase()`, returning `"INVALID"` otherwise.
3. Write a `fail(message: string): never` helper and verify why `tsc` rejects a `return` statement inside it.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
let city = "Tokyo";      // inferred: string
let port = 3000;         // inferred: number
let ready = false;       // inferred: boolean

let isAdmin: boolean;
isAdmin = true;
// isAdmin = "yes"; // TS2322: Type 'string' is not assignable to type 'boolean'.
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
function shout(input: unknown): string {
  if (typeof input === "string") {
    return input.toUpperCase();
  }
  return "INVALID";
}
```

Checking `typeof input === "string"` narrows `unknown` to `string`, making `.toUpperCase()` safe to call.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
function fail(message: string): never {
  throw new Error(message);
}
```

A function returning `never` must have an unreachable endpoint. Adding `return;` or `return undefined;` produces `TS2534: A function returning 'never' cannot have a reachable end point.`

</details>
