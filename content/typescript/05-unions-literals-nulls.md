---
title: "05. Union & Literal Types"
order: 5
readTime: "4 min"
level: "Beginner"
---

# Union & Literal Types

Why is `status: "loading" | "success" | "error"` dramatically safer than `status: string`, and how does `strictNullChecks` eliminate JavaScript's billion-dollar mistake?

## The Mental Model: Finite Choices Over Infinite Strings

Allowing `status: string` accepts `"succes"` (a silent typo) and `"banana"`. A **union type** (`|`) with **literal types** shrinks the universe of legal values down to the exact few states your program actually supports—turning impossible states into compile-time errors.

## Combining Types with `|` and Literal Unions

Union types let a value hold one of several shapes or exact literals:

```typescript
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type RetryCode = 429 | 500 | 503;

function sendRequest(url: string, method: HttpMethod): void {
  console.log(`${method} -> ${url}`);
}

sendRequest("/api/books", "GET");
// sendRequest("/api/books", "PATCH"); // Error: '"PATCH"' is not assignable to 'HttpMethod'

function formatId(id: string | number): string {
  // Only methods common to BOTH string and number work before narrowing!
  return String(id).trim();
}
```

## `strictNullChecks`, Optional Chaining (`?.`), & `??`

Without `strictNullChecks`, `null` and `undefined` sneak into every `string` and `number` silently. With `"strict": true` (which enables `strictNullChecks`), nullable values must be declared explicitly as `T | null` or `T | undefined`:

```typescript
type User = { name: string; address?: { city: string } };

function getCity(user: User | null): string {
  // Optional chaining (?.) stops safely at null/undefined
  // Nullish coalescing (??) falls back ONLY on null or undefined (preserving "")
  return user?.address?.city ?? "Unknown City";
}

console.log(getCity(null));                          // "Unknown City"
console.log(getCity({ name: "Sam" }));               // "Unknown City"
console.log(getCity({ name: "Sam", address: { city: "Pune" } })); // "Pune"
```

| Operator | Triggers On | Ideal For |
| :--- | :--- | :--- |
| `?.` (Optional chaining) | `null` or `undefined` | Deep property/method access |
| `??` (Nullish coalescing) | `null` or `undefined` | Default values (`0`, `""`, `false` kept!) |
| `\|\|` (Logical OR) | Any falsy (`0`, `""`, `false`) | Boolean fallback only—risky for numbers/strings |

```diagram
{
  "type": "tree",
  "title": "Discriminated Union Exhaustive Branches",
  "caption": "Literal union tags partition a state space into finite branches so every case can be checked exhaustively.",
  "nodes": [
    { "id": "root", "label": "state.status", "sub": "Literal union tag", "x": 270, "y": 36, "tone": "accent" },
    { "id": "b1", "label": "\"loading\"", "sub": "Pending branch", "x": 75, "y": 145, "tone": "default" },
    { "id": "b2", "label": "\"success\"", "sub": "Payload branch", "x": 205, "y": 145, "tone": "emerald" },
    { "id": "b3", "label": "\"error\"", "sub": "Failure branch", "x": 330, "y": 145, "tone": "rose" },
    { "id": "b4", "label": "else: never", "sub": "Guards new variants", "x": 470, "y": 145, "tone": "amber" }
  ],
  "edges": [
    { "from": "root", "to": "b1", "directed": true },
    { "from": "root", "to": "b2", "directed": true },
    { "from": "root", "to": "b3", "directed": true },
    { "from": "root", "to": "b4", "directed": true, "tone": "amber" }
  ]
}
```

## Watch Out: Mixing Up `||` and `??` on Valid Falsy Values

If a user's `discount: number | undefined` is `0`, writing `discount || 10` accidentally replaces `0` with `10`! Always use `discount ?? 10` so `0` and `""` survive untouched.

## Key Takeaways

- Literal union types (`"GET" | "POST"`) restrict inputs to valid domain values and catch typos at compile time.
- With `strictNullChecks`, nullable types must explicitly include `null` or `undefined`.
- Combine `?.` (optional chaining) and `??` (nullish coalescing) to read optional data safely without clobbering `0`, `""`, or `false`.

## Related Chapters

- [06. Type Narrowing & Discriminated Unions](/book/typescript/06-narrowing-type-guards)
- [09. Enums vs as const Objects](/book/typescript/09-enums-as-const)
- [21. Error Handling & Branded Types](/book/typescript/21-error-handling-patterns)

## Practice

1. Define `type Theme = "light" | "dark" | "system"` and write `applyTheme(theme: Theme)` that rejects invalid strings at compile time.
2. Write `printLength(value: string | null | undefined): number` using `?.` and `??` to return `0` when missing.
3. Test `const count = 0; count || 5` vs `count ?? 5` and explain why `??` is mandatory for numeric defaults.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme): string {
  return `Applied theme: ${theme}`;
}

applyTheme("dark");
// applyTheme("midnight"); // TS2345: Argument of type '"midnight"' is not assignable to parameter of type 'Theme'.
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
function printLength(value: string | null | undefined): number {
  return value?.length ?? 0;
}
```

`value?.length` evaluates to `number | undefined`, and `?? 0` converts `undefined` to `0` while keeping `""` (`length === 0`) accurate.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`0 || 5` evaluates to `5` because `0` is falsy in JavaScript, silently erasing a legitimate zero value. `0 ?? 5` evaluates to `0` because `??` only falls back when the left-hand side is `null` or `undefined`.

</details>
