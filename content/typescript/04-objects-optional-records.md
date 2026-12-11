---
title: "04. Objects, Optional Properties & Records"
order: 4
readTime: "8 min"
level: "Beginner"
---

# Objects, Optional Properties & Records

Why does `scores["alice"]` compile fine even when `"alice"` doesn't exist in your dictionary, and how should you model structured objects versus dynamic key-value maps?

## The Mental Model: Fixed Forms vs Open Filing Cabinets

An **object type** (`{ id: string; title: string }`) is a pre-printed form with known fields. A **Record** (`Record<string, number>`) or **index signature** (`{ [key: string]: number }`) is an open filing cabinet where new string keys can be added dynamically, all storing the same value type.

## Inline Object Types, `?`, and `readonly`

Use `?` for optional fields that might be omitted (`undefined`), and `readonly` for fields that shouldn't be mutated after creation:

```typescript
type Book = {
  readonly isbn: string;
  title: string;
  subtitle?: string; // string | undefined
};

const guide: Book = {
  isbn: "978-0-123456-47-2",
  title: "TypeScript in Practice",
};

// guide.isbn = "new"; // Error: Cannot assign to 'isbn' because it is a read-only property
const sub = guide.subtitle?.toUpperCase(); // safe access: string | undefined
```

Notice the difference between `subtitle?: string` (the key may be omitted) and `subtitle: string | undefined` (the key is required, even if its value is `undefined`).

## Index Signatures & `Record<K, V>`

When keys aren't known ahead of time—like a cache of word counts or user scores by ID—use an index signature or the cleaner `Record<K, V>` utility:

```typescript
// Index signature
type WordCounts = {
  [word: string]: number;
};

// Equivalent and often cleaner with Record<K, V>
type RolePermissions = Record<"admin" | "editor" | "viewer", string[]>;

const permissions: RolePermissions = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};
```

| Pattern | Keys Known Up Front? | Enforces Every Key Present? | Best Use Case |
| :--- | :---: | :---: | :--- |
| `{ id: number; name?: string }` | Yes | Required keys only | Entities, configs, props |
| `{ [k: string]: number }` | No | No | Dynamic maps, counters |
| `Record<UnionKeys, V>` | Yes (via union) | **Yes** (all keys required!) | Lookup tables per enum/union |

## Watch Out: Missing Keys on Index Signatures Default to Unsafe Access

By default, TypeScript assumes `wordCounts["missing"]` returns `number`, even though at runtime it returns `undefined`! Always check `if (word in counts)`—or enable `noUncheckedIndexedAccess: true` in `tsconfig.json` so lookups accurately include `undefined`.

## Practice

1. Create a `UserProfile` object type with a `readonly id: string`, required `email: string`, and optional `bio?: string`, then write a formatter that handles a missing `bio`.
2. Build a `Record<"draft" | "published" | "archived", number>` summary counter and confirm `tsc` complains if you forget `"archived"`.
3. Write a function taking `{ [key: string]: number }` that safely sums values without crashing on missing keys.
