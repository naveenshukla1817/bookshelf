---
title: "14. Mapped, Conditional & Template Literal Types"
order: 14
readTime: "10 min"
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

## Watch Out: Distributive Conditional Traps with Naked Unions

When `T` is a naked type parameter in `T extends string ? ... : ...`, passing `"a" | 1` runs the check on `"a"` and `1` *separately* and unions the results. To compare the whole union at once, wrap both sides in brackets: `[T] extends [string] ? ... : ...`.

## Practice

1. Write a `Nullable<T>` mapped type that turns every property of `T` into `T[K] | null`.
2. Build a `EventHandlers<E extends string>` type using `Capitalize<E>` and mapped types so `"save" | "cancel"` becomes `{ onSave: () => void; onCancel: () => void }`.
3. Write a conditional type `IsArray<T>` returning `true` if `T` is `readonly unknown[]` and `false` otherwise.
