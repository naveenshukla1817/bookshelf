---
title: "07. Functions & Overloads"
order: 7
readTime: "4 min"
level: "Beginner"
---

# Functions & Overloads

Why does a single TypeScript function sometimes need multiple call signatures—and when is a union return type cleaner than function overloading?

## The Mental Model: Clear Contracts at Every Entry Point

Functions are the connectors of your codebase. Annotating **parameters** enforces what callers may pass in; annotating the **return type** protects callers from unexpected changes inside the function body.

## Parameters, Return Types & Function Type Expressions

TypeScript supports optional (`?`), default (`= value`), and rest (`...args: T[]`) parameters, plus function type expressions for callbacks:

```typescript
// Default & rest parameters
function buildLog(level: "info" | "warn" = "info", ...parts: string[]): string {
  return `[${level.toUpperCase()}] ${parts.join(" ")}`;
}

// Function type alias for callbacks
type Mapper<In, Out> = (item: In, index: number) => Out;

const lengths: number[] = ["ts", "code"].map(
  ((s) => s.length) satisfies Mapper<string, number>
);
```

Notice that optional parameters (`b?: number`) must come after required parameters, whereas default parameters (`b = 10`) are automatically treated as optional by callers.

## Function Overload Signatures

When the **output type depends on the input type**, union parameters alone (`string | Date`) would force callers to narrow a `string | Date` return value. **Overload signatures** tell TypeScript the exact input-to-output mapping:

```typescript
// Overload signatures (visible to callers)
function parseDate(input: string): Date;
function parseDate(input: number): Date;
function parseDate(input: Date): string;

// Implementation signature (must cover all overloads, hidden from callers)
function parseDate(input: string | number | Date): Date | string {
  if (input instanceof Date) return input.toISOString();
  return new Date(input);
}

const d = parseDate("2026-01-01"); // Inferred: Date
const iso = parseDate(new Date()); // Inferred: string
```

| Situation | Use Union Signature | Use Overloads |
| :--- | :---: | :---: |
| Return type is always the same | **Yes** | No |
| Output type changes per input shape | No | **Yes** |
| Complex generics can express relationship | Consider generics first | Optional |

## Watch Out: Calling the Implementation Signature Directly

Beginners are often shocked when `parseDate(x)` fails even though `x` is `string | number`! Callers can **only** see the overload signatures above the implementation—never the combined implementation signature itself. If callers pass a union, add an explicit overload or prefer a conditional/generic type.

## Key Takeaways

- Annotate function parameters and return types to enforce clean contracts across module boundaries.
- Function type aliases (`type Mapper<In, Out> = ...`) standardize callback signatures without repeating inline types.
- Use overload signatures only when the return type depends on specific input types; callers can invoke only the overload signatures, not the hidden implementation signature.

## Related Chapters

- [11. Generics Fundamentals](/book/typescript/11-generics-fundamentals)
- [14. Mapped, Conditional & Template Literal Types](/book/typescript/14-mapped-conditional-types)
- [02. Functions & Closures (JavaScript)](/book/javascript/02-functions)

## Practice

1. Write `formatPrice(amount: number, currency = "USD", includeSymbol?: boolean): string` and test calling it with 1, 2, and 3 arguments.
2. Define a `type Predicate<T> = (value: T) => boolean` function type and pass an implementation into a `filterItems` helper.
3. Write an overloaded `double(val: number): number` / `double(val: string): string` function and verify both return types are inferred accurately.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
function formatPrice(
  amount: number,
  currency = "USD",
  includeSymbol = true
): string {
  const formatted = amount.toFixed(2);
  return includeSymbol ? `${currency} ${formatted}` : formatted;
}

formatPrice(19.9);               // "USD 19.90"
formatPrice(19.9, "EUR");        // "EUR 19.90"
formatPrice(19.9, "INR", false); // "19.90"
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
type Predicate<T> = (value: T) => boolean;

function filterItems<T>(items: readonly T[], pred: Predicate<T>): T[] {
  return items.filter(pred);
}

const evens = filterItems([1, 2, 3, 4], (n) => n % 2 === 0); // number[]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
function double(val: number): number;
function double(val: string): string;
function double(val: number | string): number | string {
  return typeof val === "number" ? val * 2 : val + val;
}

const n = double(5);    // inferred: number
const s = double("hi"); // inferred: string
```

</details>
