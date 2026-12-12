---
title: "12. Generic Interfaces, Defaults & infer"
order: 12
readTime: "4 min"
level: "Intermediate"
---

# Generic Interfaces, Defaults & infer

How do libraries wrap every API response in `ApiResponse<T = unknown>`—and how can TypeScript extract an inner type *out* of an existing Promise or function automatically?

## The Mental Model: Reusable Containers & Reverse Engineering

A **generic interface or class** is a shipping container parameterized by whatever cargo `<T>` sits inside. Default type parameters (`= unknown`) provide a sensible fallback when callers omit `<T>`. Meanwhile, **`infer`** inside conditional types lets TypeScript crack open a container and pull out the type tucked inside.

## Generic Interfaces, Defaults & Generic Classes

Generic interfaces and classes standardize wrappers like pagination, API responses, and data structures:

```typescript
// Generic interface with a default type parameter (= unknown)
interface ApiResponse<T = unknown> {
  ok: boolean;
  data: T;
  timestamp: number;
}

const rawRes: ApiResponse = { ok: true, data: { ping: 1 }, timestamp: 1700000000 };
const bookRes: ApiResponse<{ title: string }> = {
  ok: true,
  data: { title: "TypeScript Mastery" },
  timestamp: 1700000001,
};

// Generic class
class Stack<T> {
  private items: T[] = [];
  push(item: T): void { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
}

const numStack = new Stack<number>();
numStack.push(10);
```

## Unwrapping Types with `infer`

Inside a conditional type (`T extends ... ? TrueBranch : FalseBranch`), the **`infer`** keyword declares a temporary type variable that captures part of `T`:

```typescript
// Extract the resolved type inside a Promise<T>
type UnwrapPromise<T> = T extends Promise<infer Inner> ? Inner : T;

type A = UnwrapPromise<Promise<string>>; // string
type B = UnwrapPromise<number>;          // number

// Extract the element type of an array (or return T as-is)
type ElementType<T> = T extends readonly (infer Item)[] ? Item : T;

type BookItem = ElementType<{ title: string }[]>; // { title: string }

// Extract a function's return type (how built-in ReturnType<T> works!)
type MyReturnType<T> = T extends (...args: never[]) => infer R ? R : never;

function loadCount() { return 42; }
type Count = MyReturnType<typeof loadCount>; // number
```

| Pattern | Purpose | Example |
| :--- | :--- | :--- |
| `interface Box<T = string>` | Optional type parameter | `const b: Box` uses `string` |
| `class Cache<K, V>` | Type-safe stateful container | `new Cache<string, User>()` |
| `T extends Promise<infer U>` | Pattern-match & capture inner type | `Awaited<T>` / `ReturnType<T>` |

## Watch Out: Using `infer` Outside Conditional `extends` Clauses

You cannot write `infer` in an ordinary `type` alias or function signature—it is **only legal** on the right-hand side of `extends` inside a conditional type (`T extends Wrapper<infer X> ? ... : ...`).

## Key Takeaways

- Generic interfaces and classes parameterize reusable containers like `ApiResponse<T>` and `Stack<T>`.
- Default type parameters (`<T = unknown>`) make generic wrappers ergonomic when callers omit explicit type arguments.
- `infer` inside a conditional `extends` clause extracts inner types from Promises, arrays, or function signatures automatically.

## Related Chapters

- [11. Generics Fundamentals](/book/typescript/11-generics-fundamentals)
- [13. Built-in Utility Types](/book/typescript/13-utility-types)
- [14. Mapped, Conditional & Template Literal Types](/book/typescript/14-mapped-conditional-types)

## Practice

1. Define `interface Paginated<T = Record<string, unknown>>` with `items: T[]`, `page: number`, and `total: number`, and instantiate it both with and without an explicit type argument.
2. Implement a generic `KeyValueStore<K extends string, V>` class with `set(key: K, val: V)` and `get(key: K): V | undefined`.
3. Write a `FirstArg<T>` conditional type using `infer` that extracts the first parameter type of any function, returning `never` if the function takes no arguments.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
interface Paginated<T = Record<string, unknown>> {
  items: T[];
  page: number;
  total: number;
}

const genericPage: Paginated = { items: [{ id: 1 }], page: 1, total: 1 };
const userPage: Paginated<{ name: string }> = {
  items: [{ name: "Ada" }],
  page: 1,
  total: 1,
};
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
class KeyValueStore<K extends string, V> {
  private map = new Map<K, V>();

  set(key: K, val: V): void {
    this.map.set(key, val);
  }

  get(key: K): V | undefined {
    return this.map.get(key);
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
type FirstArg<T> = T extends (first: infer Arg, ...rest: never[]) => unknown
  ? Arg
  : never;

type A = FirstArg<(id: number, flag: boolean) => void>; // number
type B = FirstArg<() => void>;                           // never
```

</details>
