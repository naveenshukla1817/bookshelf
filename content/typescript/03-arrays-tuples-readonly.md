---
title: "03. Arrays, Tuples & readonly"
order: 3
readTime: "3 min"
level: "Beginner"
---

# Arrays, Tuples & readonly

How do you stop a teammate from accidentally pushing a `boolean` into a list of prices—or mutating a coordinate pair `[lat, lng]` that was never meant to change?

## The Mental Model: Homogeneous Lists vs Fixed Slots

An **array** (`T[]`) is an open-ended train where every car carries the same cargo type. A **tuple** (`[string, number]`) is a fixed-length tray with labeled compartments—slot 0 holds a string, slot 1 holds a number, and swapping them is a compile error.

## Typing Arrays & Tuples

You can write arrays either as `T[]` (preferred for readability) or `Array<T>`. Tuples fix both length and element types by position, and modern TypeScript lets you add descriptive labels:

```typescript
// Homogeneous arrays
const tags: string[] = ["ts", "web", "strict"];
const scores: Array<number> = [98, 87, 92];

// Tuples: fixed positions & types
type UserPair = [string, number];
const alice: UserPair = ["Alice", 42];

// Labeled tuples improve IDE tooltips without changing runtime behavior
type Range = [min: number, max: number];
const portRange: Range = [3000, 3999];

// Optional trailing tuple elements
type HttpResult = [status: number, body?: string];
const ok: HttpResult = [204];
```

## Locking Mutations with `readonly` and `as const`

`const` only prevents reassigning the variable—it still lets you `.push()` or overwrite indices. Adding `readonly` or `as const` protects the contents at compile time:

```typescript
const steps: readonly string[] = ["parse", "check", "emit"];
// steps.push("deploy"); // Error: Property 'push' does not exist on type 'readonly string[]'

// 'as const' creates a deeply readonly tuple of exact literal values
const ORIGIN = [0, 0] as const;
// Type is: readonly [0, 0]
```

| Syntax | Can Reassign Elements? | Can `.push()`? | Exact Length Known? |
| :--- | :---: | :---: | :---: |
| `number[]` | Yes | Yes | No |
| `readonly number[]` | No | No | No |
| `[number, number]` | Yes | Yes (watch out!) | Yes (2) |
| `readonly [number, number]` | No | No | Yes (2) |

## Watch Out: Calling `.push()` on a Non-Readonly Tuple

Surprisingly, TypeScript allows `alice.push(99)` on a mutable tuple `[string, number]` because tuples are arrays at runtime! Always mark fixed data structures `readonly [string, number]` or `as const` so accidental mutations are caught immediately.

## Key Takeaways

- Arrays (`T[]`) represent variable-length homogeneous collections, while tuples (`[A, B]`) encode fixed positional types.
- `const` only stops variable reassignment; `readonly` and `as const` prevent `.push()`, `.pop()`, and index writes at compile time.
- Labeled tuple elements (`[min: number, max: number]`) improve editor readability without changing runtime values.

## Related Chapters

- [02. Type Inference & Basic Types](/book/typescript/02-inference-basic-types)
- [04. Objects, Optional Properties & Records](/book/typescript/04-objects-optional-records)
- [09. Enums vs as const Objects](/book/typescript/09-enums-as-const)

## Practice

1. Define a `readonly string[]` list of supported currencies (`"USD"`, `"EUR"`, `"INR"`) and verify `tsc` blocks `.pop()` and index reassignment.
2. Create a labeled tuple type `RgbColor = readonly [red: number, green: number, blue: number]` and write a function `toHex(color: RgbColor): string`.
3. Declare `const routes = ["/home", "/books", "/about"] as const;` and inspect the inferred type in your editor hover tooltip.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
const currencies: readonly string[] = ["USD", "EUR", "INR"];
// currencies.pop();     // TS2339: Property 'pop' does not exist on type 'readonly string[]'.
// currencies[0] = "GBP"; // TS2542: Index signature in type 'readonly string[]' only permits reading.
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
type RgbColor = readonly [red: number, green: number, blue: number];

function toHex([r, g, b]: RgbColor): string {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0"))
      .join("")
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Hovering over `routes` shows `readonly ["/home", "/books", "/about"]` — a deeply readonly 3-element tuple of exact string literals rather than `string[]`.

</details>
