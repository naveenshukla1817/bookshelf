---
title: "11. Generics Fundamentals"
order: 11
readTime: "4 min"
level: "Intermediate"
---

# Generics Fundamentals

Why write `firstString(arr: string[])` and `firstNumber(arr: number[])` separately—or fall back to `any` and lose all autocomplete—when a single generic `<T>` handles every type safely?

## The Mental Model: Type Parameters as Fill-in-the-Blank Slots

If normal function parameters are placeholders for **values** (`x`, `y`), **generics** (`<T>`) are placeholders for **types**. Whatever type goes into the slot when you call the function flows straight through to the return type—preserving full type information automatically.

## Generic Functions & Type Inference

You rarely need to pass `<string>` manually; TypeScript infers `T` from the argument you provide:

```typescript
function firstItem<T>(items: readonly T[]): T | undefined {
  return items[0];
}

const firstNum = firstItem([10, 20, 30]);      // Inferred: number | undefined
const firstBook = firstItem(["TS", "React"]);  // Inferred: string | undefined

// Multiple type parameters: transforming Input -> Output
function pair<A, B>(first: A, second: B): readonly [A, B] {
  return [first, second];
}

const entry = pair("age", 30); // readonly [string, number]
```

## Constraining Generics with `extends` & `keyof T`

Unconstrained `<T>` allows *anything*—even numbers without `.length`. Use `T extends Constraint` to require specific capabilities, and `K extends keyof T` to guarantee safe dynamic property lookups:

```typescript
// Require any object/string that has a numeric length
function logLength<T extends { length: number }>(item: T): T {
  console.log("Length:", item.length);
  return item;
}

logLength("hello");      // OK
logLength([1, 2, 3]);    // OK
// logLength(42);        // Error: Argument of type 'number' is not assignable to '{ length: number }'

// Type-safe property getter using keyof T
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const book = { title: "TS Guide", pages: 240 };
const pages = getProp(book, "pages"); // Inferred: number!
// getProp(book, "author");           // Error: '"author"' is not assignable to '"title" | "pages"'
```

| Syntax | Meaning | Example |
| :--- | :--- | :--- |
| `<T>` | Unconstrained type variable | `identity<T>(x: T): T` |
| `<T extends Base>` | `T` must have at least `Base`'s shape | `<T extends { id: string }>` |
| `<K extends keyof T>` | `K` must be a valid key of `T` | `getProp(user, "email")` |
| `T[K]` | Indexed access type (value type at key `K`) | `Book["pages"]` -> `number` |

```diagram
{
  "type": "flow",
  "title": "Generic Type Parameter Flow",
  "caption": "TypeScript infers <T> from the call-site argument, verifies any extends constraint, and threads T into the return type.",
  "nodes": [
    { "id": "call", "label": "Call Argument", "sub": "[\"TS\", \"React\"]", "tone": "accent" },
    { "id": "infer", "label": "Infer Type <T>", "sub": "T = string", "tone": "amber" },
    { "id": "check", "label": "Constraint Check", "sub": "T extends Base?", "tone": "default" },
    { "id": "ret", "label": "Return Type", "sub": "string | undefined", "tone": "emerald" }
  ],
  "edges": ["infers T", "validates", "flows out"]
}
```

## Watch Out: Over-Engineering Unnecessary Type Parameters

If a type parameter appears only once in a signature (e.g., `function print<T>(x: T): void`), it isn't connecting an input to an output—use `unknown` instead! Generics shine when linking two inputs or an input to a return type.

## Key Takeaways

- Generic type parameters (`<T>`) preserve the exact relationship between function inputs and return types without duplicating code or losing safety with `any`.
- Constrain generics with `T extends Shape` so the compiler knows which properties or methods are guaranteed on `T`.
- Pair `K extends keyof T` with indexed access `T[K]` to write refactoring-safe property lookup helpers.

## Related Chapters

- [07. Functions & Overloads](/book/typescript/07-functions-overloads)
- [12. Generic Interfaces, Defaults & infer](/book/typescript/12-generic-classes-infer)
- [13. Built-in Utility Types](/book/typescript/13-utility-types)

## Practice

1. Write a generic `wrapInArray<T>(value: T): T[]` function and verify `tsc` infers `string[]` and `number[]` without explicit type arguments.
2. Implement `findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined`.
3. Write `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]` and test extracting `"title"` from an array of book objects.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
function wrapInArray<T>(value: T): T[] {
  return [value];
}

const names = wrapInArray("Ada"); // string[]
const nums = wrapInArray(42);     // number[]
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
function findById<T extends { id: string }>(
  items: readonly T[],
  id: string
): T | undefined {
  return items.find((item) => item.id === id);
}
```

The `extends { id: string }` constraint guarantees every element has an `id` property while preserving the full element type `T` in the return value.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const books = [{ title: "TS", pages: 200 }];
const titles = pluck(books, "title"); // string[]
```

</details>
