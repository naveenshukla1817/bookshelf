---
title: "08. interface vs type Aliases"
order: 8
readTime: "4 min"
level: "Beginner"
---

# interface vs type Aliases

If both `interface` and `type` can describe an object with `id` and `name`, why do teams argue endlessly over which keyword to pick—and what are the three real technical differences?

## The Mental Model: Extensible Contracts vs Algebraic Formulas

Think of an `interface` as an **open object blueprint** designed for shapes and inheritance (`extends`). Think of a `type` alias as a **flexible type formula** (`=`) that can name anything—primitives, tuples, unions (`|`), intersections (`&`), or mapped types.

## Key Technical Differences

In everyday object modeling, `interface` and `type` look almost identical, yet they behave differently in three critical areas:

```typescript
// 1. Extending & combining
interface Entity {
  id: string;
}
interface Book extends Entity {
  title: string;
}

type Timestamped = { createdAt: Date };
type AuditableBook = Book & Timestamped; // Intersection with '&'

// 2. Declaration merging (ONLY works with interface!)
interface WindowConfig {
  theme: "light" | "dark";
}
interface WindowConfig {
  zoom: number;
}
// Merged automatically -> { theme: "light" | "dark"; zoom: number }
```

Only `type` can declare unions, primitives, or tuples:

```typescript
type Status = "idle" | "busy";           // Impossible with interface
type Point = readonly [number, number];  // Impossible with interface
```

## Excess Property Checks

When you pass an **object literal** directly to an `interface` or `type`, TypeScript flags unexpected typos (`Excess Property Checks`):

```typescript
interface User {
  name: string;
}

// Error: Object literal may only specify known properties, and 'nmae' does not exist
// const u: User = { name: "Ada", nmae: "typo" };

// Wait: assigning through an intermediate variable bypasses excess property checks!
const raw = { name: "Ada", extra: true };
const u2: User = raw; // Allowed via structural typing
```

| Feature | `interface` | `type` |
| :--- | :---: | :---: |
| Object shapes & methods | Yes | Yes |
| Unions, primitives, tuples | **No** | **Yes** |
| Declaration merging | **Yes** | **No** |
| `extends` vs `&` intersection | `extends` (faster error messages) | `&` (can conflict to `never`) |

## Watch Out: Silent `never` Conflicts in `&` Intersections

If two `interface`s extend each other with conflicting types for `id`, `tsc` reports a clear error immediately. With `type A = { id: string } & { id: number }`, TypeScript silently produces `id: never`—which only blows up later when you try to construct the object!

## Key Takeaways

- Use `interface` for extensible object contracts, class `implements`, and library declarations that benefit from declaration merging.
- Use `type` aliases for unions, tuples, primitives, mapped types, and algebraic intersections.
- Object literals undergo excess property checks to catch typos immediately, whereas assigning via an intermediate variable uses structural subtyping.

## Related Chapters

- [04. Objects, Optional Properties & Records](/book/typescript/04-objects-optional-records)
- [15. Classes, Modifiers & Abstract Classes](/book/typescript/15-classes-modifiers)
- [17. Modules, .d.ts Files & @types](/book/typescript/17-modules-declaration-files)

## Practice

1. Convert an object `type` with `extends`-like behavior into an `interface` hierarchy (`Person` -> `Author`).
2. Demonstrate declaration merging by extending an `interface AppSettings` across two blocks, then confirm `type` rejects duplicate names.
3. Trigger an excess property check error with an object literal and observe why structural typing allows an intermediate variable.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
interface Person {
  id: string;
  name: string;
}

interface Author extends Person {
  publishedBooks: number;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
interface AppSettings {
  locale: string;
}
interface AppSettings {
  darkMode: boolean;
}
// Merged shape: { locale: string; darkMode: boolean }

// type BadSettings = { locale: string };
// type BadSettings = { darkMode: boolean }; // TS2300: Duplicate identifier 'BadSettings'.
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
interface Item {
  title: string;
}

// Excess property check catches literal typos:
// const bad: Item = { title: "Book", titl: "typo" }; // TS2353

// Intermediate variable bypasses literal excess check via structural subtyping:
const draft = { title: "Book", extraMeta: 1 };
const ok: Item = draft;
```

</details>
