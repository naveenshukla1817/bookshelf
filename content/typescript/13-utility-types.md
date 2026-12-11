---
title: "13. Built-in Utility Types"
order: 13
readTime: "9 min"
level: "Intermediate"
---

# Built-in Utility Types

Why rewrite `UserUpdate`, `UserPreview`, and `PublicUser` by hand every time your `User` interface grows a field—when TypeScript ships built-in transformers to derive them automatically?

## The Mental Model: TypeScript's Built-in Type Transformers

Think of **utility types** as pure functions that take an existing type as input and return a modified type as output. When the base `Book` or `User` model changes, every derived DTO (`Partial<Book>`, `Pick<Book, ...>`, `Omit<Book, ...>`) updates in lockstep.

## Object Shape Utilities

Here are the everyday workhorses for CRUD forms, patches, and immutable state:

```typescript
interface Book {
  id: string;
  title: string;
  author: string;
  pages?: number;
}

// Partial<T>: makes all properties optional (great for PATCH updates)
type BookPatch = Partial<Book>;

// Required<T>: strips '?' so every property is mandatory
type CompleteBook = Required<Book>;

// Readonly<T>: prevents top-level property mutation
type FrozenBook = Readonly<Book>;

// Pick<T, K> & Omit<T, K>: select or remove specific keys
type BookSummary = Pick<Book, "id" | "title">;
type NewBookInput = Omit<Book, "id">;

const draft: NewBookInput = { title: "TS Deep Dive", author: "Ada" };
```

## Union & Function Utilities

TypeScript also provides utilities for filtering unions and inspecting functions and promises:

```typescript
type Role = "admin" | "editor" | "viewer" | "guest";

// Exclude<Union, Removed> & Extract<Union, Kept>
type StaffRole = Exclude<Role, "guest">;          // "admin" | "editor" | "viewer"
type ReadOnlyRole = Extract<Role, "viewer" | "guest">; // "viewer" | "guest"

// Record<Keys, Value>
type RoleBadges = Record<StaffRole, string>;

// ReturnType<Fn> & Awaited<PromiseType>
async function fetchUser() {
  return { id: "u1", name: "Ada" };
}
type FetchResult = ReturnType<typeof fetchUser>; // Promise<{ id: string; name: string }>
type LoadedUser = Awaited<FetchResult>;          // { id: string; name: string }
```

| Utility | Input | Result |
| :--- | :--- | :--- |
| `Partial<T>` / `Required<T>` | Object type | All props optional / required |
| `Readonly<T>` | Object type | Top-level props `readonly` |
| `Pick<T, K>` / `Omit<T, K>` | Object + keys | Subset / complement of keys |
| `Exclude<U, M>` / `Extract<U, M>` | Union types | Filtered union members |
| `Record<K, V>` | Key union + value | Object mapping every `K` to `V` |
| `ReturnType<F>` / `Awaited<P>` | Function / Promise | Return type / resolved value |

## Watch Out: `Readonly<T>` and `Partial<T>` Are Shallow

`Readonly<User>` only freezes top-level properties—nested objects like `user.profile.avatar` remain mutable! Likewise, `Omit<T, "tyop">` silently accepts misspelled keys in standard `Omit`; double-check key names or build a strict helper.

## Practice

1. Given `interface Task { id: string; title: string; done: boolean; notes?: string }`, derive `TaskCreate` (`Omit`), `TaskUpdate` (`Partial` without `id`), and `TaskStrict` (`Required`).
2. Use `Exclude` on `"pending" | "active" | "deleted" | "archived"` to create an `EditableStatus` union without `"deleted"`.
3. Extract the resolved return type of an `async function loadConfig()` using `Awaited<ReturnType<typeof loadConfig>>`.
