---
title: "05. Union & Literal Types"
order: 5
readTime: "8 min"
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

## Watch Out: Mixing Up `||` and `??` on Valid Falsy Values

If a user's `discount: number | undefined` is `0`, writing `discount || 10` accidentally replaces `0` with `10`! Always use `discount ?? 10` so `0` and `""` survive untouched.

## Practice

1. Define `type Theme = "light" | "dark" | "system"` and write `applyTheme(theme: Theme)` that rejects invalid strings at compile time.
2. Write `printLength(value: string | null | undefined): number` using `?.` and `??` to return `0` when missing.
3. Test `const count = 0; count || 5` vs `count ?? 5` and explain why `??` is mandatory for numeric defaults.
