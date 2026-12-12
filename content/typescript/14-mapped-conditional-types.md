---
title: "14. Mapped, Conditional & Template Literal Types"
order: 14
readTime: "4 min"
level: "Intermediate"
---

# Mapped, Conditional & Template Literal Types

How does TypeScript generate `onClick`, `onFocus`, and `onHover` event handler types from a simple `"click" | "focus" | "hover"` union—without anyone writing them manually?

## The Mental Model: Type-Level Loops, Branches & String Interpolation

Once you understand generics, TypeScript gives you three meta-programming primitives that operate entirely on types:
- **Mapped types** act like `.map()` over object keys.
- **Conditional types** act like ternary `if/else` (`? :`) expressions on types.
- **Template literal types** act like `` `${prefix}${name}` `` string interpolation for literal unions.

## Mapped Types: Transforming Every Key

A mapped type iterates over a union of keys (`[K in keyof T]`) to transform values, optionality (`?` / `-?`), or mutability (`readonly` / `-readonly`):

```typescript
type Flags<T> = {
  [K in keyof T]: boolean;
};

type FeatureSet = { darkMode: string; betaSearch: number };
type FeatureFlags = Flags<FeatureSet>;
// { darkMode: boolean; betaSearch: boolean }

// Key remapping with 'as' (TS 4.1+)
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }
```

## Conditional Types & Template Literal Types

Conditional types branch on `T extends U ? X : Y`, and distribute automatically over unions. Template literal types combine string unions using intrinsic helpers like `Capitalize`, `Uppercase`, and `Lowercase`:

```typescript
// Distributive conditional type: filters null & undefined out of unions
type NonNull<T> = T extends null | undefined ? never : T;
type Clean = NonNull<string | null | undefined>; // string

// Template literal types for type-safe event names
type UiEvent = "click" | "hover" | "submit";
type EventHandlerName = `on${Capitalize<UiEvent>}`;
// "onClick" | "onHover" | "onSubmit"

type HttpRoute = `/${"books" | "users"}/${string}`;
const validRoute: HttpRoute = "/books/ts-101"; // Valid!
// const badRoute: HttpRoute = "/posts/1";     // Compile error!
```

| Construct | JS Runtime Analogy | Typical Purpose |
| :--- | :--- | :--- |
| `{ [K in keyof T]: ... }` | `Object.entries().map()` | Validators, DTOs, getters |
| `T extends U ? X : Y` | `cond ? a : b` | Type filtering, `infer` |
| `` `on${Capitalize<E>}` `` | Template string `` `...` `` | Event handlers, CSS/route strings |

```diagram
{
  "type": "flow",
  "title": "Mapped & Conditional Type Transformation",
  "caption": "TypeScript iterates keys via keyof T, remaps names or branches conditionally, and emits the derived object type.",
  "nodes": [
    { "id": "src", "label": "Input Type T", "sub": "{ name: string }", "tone": "default" },
    { "id": "keys", "label": "keyof T Loop", "sub": "K in \"name\" | ...", "tone": "accent" },
    { "id": "remap", "label": "Key & Branch", "sub": "as getName / ? :", "tone": "amber" },
    { "id": "out", "label": "Derived Type", "sub": "{ getName: () => T }", "tone": "emerald" }
  ],
  "edges": ["iterate", "transform", "emit type"]
}
```

## Watch Out: Distributive Conditional Traps with Naked Unions

When `T` is a naked type parameter in `T extends string ? ... : ...`, passing `"a" | 1` runs the check on `"a"` and `1` *separately* and unions the results. To compare the whole union at once, wrap both sides in brackets: `[T] extends [string] ? ... : ...`.

## Key Takeaways

- Mapped types (`{ [K in keyof T]: ... }`) transform every property of an object type and can rename keys via `as`.
- Conditional types (`T extends U ? X : Y`) distribute across naked union type parameters unless wrapped in tuples (`[T] extends [U]`).
- Template literal types compose string literal unions with helpers like `Capitalize<S>` to type event names and routes safely.

## Related Chapters

- [12. Generic Interfaces, Defaults & infer](/book/typescript/12-generic-classes-infer)
- [13. Built-in Utility Types](/book/typescript/13-utility-types)
- [19. Typing the DOM & Events](/book/typescript/19-typing-dom-events)

## Practice

1. Write a `Nullable<T>` mapped type that turns every property of `T` into `T[K] | null`.
2. Build a `EventHandlers<E extends string>` type using `Capitalize<E>` and mapped types so `"save" | "cancel"` becomes `{ onSave: () => void; onCancel: () => void }`.
3. Write a conditional type `IsArray<T>` returning `true` if `T` is `readonly unknown[]` and `false` otherwise.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

type NullableBook = Nullable<{ title: string; pages: number }>;
// { title: string | null; pages: number | null }
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
type EventHandlers<E extends string> = {
  [K in E as `on${Capitalize<K>}`]: () => void;
};

type DialogHandlers = EventHandlers<"save" | "cancel">;
// { onSave: () => void; onCancel: () => void }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
type IsArray<T> = [T] extends [readonly unknown[]] ? true : false;

type A = IsArray<string[]>; // true
type B = IsArray<string>;   // false
```

Wrapping `T` in `[T]` prevents union distribution if `IsArray<string[] | number>` is tested.

</details>
