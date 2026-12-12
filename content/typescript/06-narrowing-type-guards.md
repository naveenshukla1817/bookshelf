---
title: "06. Type Narrowing & Discriminated Unions"
order: 6
readTime: "5 min"
level: "Beginner"
---

# Type Narrowing & Discriminated Unions

How does TypeScript magically know inside an `if` branch that `response.data` exists—and how can you force the compiler to scream if you forget to handle a new union case?

## The Mental Model: Funneling Broad Types into Exact Shapes

Think of **type narrowing** as a series of security gates. A broad union like `string | number | Date` enters at the top; each `typeof`, `instanceof`, or `in` check filters out impossible candidates until TypeScript knows the exact type inside each branch.

## Built-in Narrowing & Custom `is` Type Predicates

TypeScript tracks control flow automatically across `typeof`, `instanceof`, `in`, and truthiness checks. When checking complex objects repeatedly, write a custom **type predicate** (`param is Type`):

```typescript
function formatValue(val: string | number | Date): string {
  if (typeof val === "string") return val.trim();
  if (val instanceof Date) return val.toISOString();
  return val.toFixed(2); // TypeScript knows only 'number' remains!
}

type Admin = { role: "admin"; permissions: string[] };
type Guest = { role: "guest" };

// Custom type guard using 'is'
function isAdmin(user: Admin | Guest): user is Admin {
  return "permissions" in user && user.role === "admin";
}
```

## Discriminated Unions & `never` Exhaustiveness Checks

The single most powerful pattern in TypeScript is the **discriminated union**: every member shares a common literal tag property (like `status` or `kind`). Pairing a `switch` with a `never` helper guarantees you handle every case:

```typescript
type ApiState =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; message: string };

function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

function renderState(state: ApiState): string {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      return `Loaded ${state.data.length} items`;
    case "error":
      return `Failed: ${state.message}`;
    default:
      // If you add { status: "idle" } later, this line fails to compile!
      return assertNever(state);
  }
}
```

| Narrowing Tool | Works Best On | Example |
| :--- | :--- | :--- |
| `typeof x === "string"` | Primitives | `string`, `number`, `boolean` |
| `x instanceof Date` | Class instances | `Date`, `Error`, custom classes |
| `"key" in obj` | Plain object shapes | Distinguishing `{ a }` vs `{ b }` |
| `x is Foo` | Reusable complex checks | Validating API objects |
| `switch (x.kind)` + `never` | Discriminated unions | State machines, Redux actions |

```diagram
{
  "type": "flow",
  "title": "Union Narrowing Control Flow",
  "caption": "Each control-flow guard eliminates candidate union members until only the matching type remains in that branch.",
  "nodes": [
    { "id": "in", "label": "Input: Union", "sub": "string | number | Date", "tone": "default" },
    { "id": "g1", "label": "typeof === 'string'", "sub": "True -> string", "tone": "accent" },
    { "id": "g2", "label": "instanceof Date", "sub": "True -> Date", "tone": "amber" },
    { "id": "out", "label": "Fallback Branch", "sub": "Narrowed -> number", "tone": "emerald" }
  ],
  "edges": ["enter", "if false", "if false"]
}
```

## Watch Out: Returning `boolean` Instead of `x is Type`

If `isAdmin` returns `: boolean` instead of `: user is Admin`, TypeScript forgets what you checked as soon as the function returns! Whenever a helper validates a type, annotate its return type with `param is NarrowType`.

## Key Takeaways

- TypeScript narrows unions automatically through `typeof`, `instanceof`, `in`, and equality checks along control-flow paths.
- Reusable validator helpers must return a type predicate (`param is NarrowType`), not plain `boolean`, so callers keep the narrowed type.
- Discriminated unions paired with `switch` and a `never` helper catch unhandled variants at compile time whenever a new union case is added.

## Related Chapters

- [05. Union & Literal Types](/book/typescript/05-unions-literals-nulls)
- [16. Async TypeScript & Typed Fetch](/book/typescript/16-async-typed-fetch)
- [21. Error Handling & Branded Types](/book/typescript/21-error-handling-patterns)

## Practice

1. Model a `Shape` discriminated union with `circle` (`radius`), `square` (`size`), and `rectangle` (`width`, `height`) variants using `kind` as the tag.
2. Write `area(shape: Shape): number` with a `switch` statement and a `never` exhaustiveness guard in the `default` branch.
3. Add a `triangle` variant to `Shape` and verify `tsc` catches the missing `case` inside `area()`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; size: number }
  | { kind: "rectangle"; width: number; height: number };
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
function assertNever(x: never): never {
  throw new Error(`Unhandled shape: ${JSON.stringify(x)}`);
}

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.size ** 2;
    case "rectangle":
      return shape.width * shape.height;
    default:
      return assertNever(shape);
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Adding `| { kind: "triangle"; base: number; height: number }` to `Shape` without updating `area()` causes `assertNever(shape)` in the `default` branch to fail compilation with `TS2345: Argument of type '{ kind: "triangle"; base: number; height: number; }' is not assignable to parameter of type 'never'.`

</details>
