---
title: "18. Strict tsconfig.json Mastery"
order: 18
readTime: "4 min"
level: "Advanced"
---

# Strict tsconfig.json Mastery

Why does `"strict": true` still let `arr[99].toUpperCase()` and `{ email: undefined }` slip past TypeScript—and which three extra `tsconfig.json` flags close those final loopholes?

## The Mental Model: Turning Up the Guardrails Intentionally

`"strict": true` enables TypeScript's core safety suite (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, and more). Yet TypeScript ships a few **stricter opt-in flags** that catch real-world undefined bugs, bundler mismatches, and optional-property subtleties.

## Production-Grade `tsconfig.json` Settings

Here is a battle-tested `tsconfig.json` configuration for modern TypeScript apps:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "isolatedModules": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

## What the Extra Flags Actually Catch

1. **`noUncheckedIndexedAccess: true`**: Makes array and dictionary lookups return `T | undefined` instead of lying that element `99` exists!

```typescript
const tags = ["ts", "js"];
const third = tags[2]; // With flag ON: string | undefined (instead of string!)
// third.toUpperCase(); // Caught at compile time!
if (third) console.log(third.toUpperCase());
```

2. **`exactOptionalPropertyTypes: true`**: Stops callers from passing explicit `{ theme: undefined }` when `theme?: "light" | "dark"` only meant "omit the key".
3. **`isolatedModules: true`**: Ensures every file can be transpiled independently by Vite, SWC, or esbuild (disallowing unsafe `const enum` and re-exporting types without `export type`).
4. **`paths: { "@/*": ["./src/*"] }`**: Enables clean imports (`import { api } from "@/lib/api"`) instead of `../../../lib/api`.

| Flag | Bug It Prevents | Recommended? |
| :--- | :--- | :---: |
| `strict` | Implicit `any`, null crashes | **Always** |
| `noUncheckedIndexedAccess` | Out-of-bounds `arr[i]` crashes | **Yes (apps)** |
| `exactOptionalPropertyTypes` | `{ prop: undefined }` vs omitted key | **Yes (strict APIs)** |
| `isolatedModules` | Bundler/SWC transpile errors | **Always** |

## Watch Out: `tsconfig.json` `paths` Do Not Rewrite Emitted Node.js Imports

Adding `"@/*": ["./src/*"]` teaches `tsc` and your IDE where `@/utils` lives, but `tsc` does **not** rewrite `@/utils` back to relative paths in compiled `.js` output! Pair `paths` with a bundler (Vite, Next.js, tsup) or Node subpath imports (`package.json` `"imports"`).

## Key Takeaways

- `"strict": true` enables core protections, while `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` close remaining `undefined` loopholes.
- `isolatedModules` guarantees every `.ts` file can be safely transpiled individually by Vite, SWC, or esbuild.
- Configure `paths` for clean `@/` imports during type-checking, but pair them with a bundler or Node `"imports"` at runtime.

## Related Chapters

- [01. Setup, tsc & Why TypeScript Exists](/book/typescript/01-setup-tsc)
- [04. Objects, Optional Properties & Records](/book/typescript/04-objects-optional-records)
- [17. Modules, .d.ts Files & @types](/book/typescript/17-modules-declaration-files)

## Practice

1. Enable `"noUncheckedIndexedAccess": true` in a project and fix the resulting `T | undefined` checks on `arr[0]` and `dict[key]`.
2. Test `"exactOptionalPropertyTypes": true` with `{ timeout?: number }` and see why `{ timeout: undefined }` becomes an error unless written `timeout?: number | undefined`.
3. Configure `"paths": { "@/*": ["./src/*"] }` and verify `tsc --noEmit` resolves `@/models/book` cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
const items = ["alpha", "beta"];
const first = items[0]; // string | undefined
if (first !== undefined) {
  console.log(first.toUpperCase());
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
interface RequestOpts {
  timeout?: number;
}

// With exactOptionalPropertyTypes: true:
const valid: RequestOpts = {};
// const invalid: RequestOpts = { timeout: undefined }; // TS2375!
```

To allow explicit `undefined`, declare `timeout?: number | undefined`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In `tsconfig.json`, set `"baseUrl": "."` and `"paths": { "@/*": ["./src/*"] }`. Running `npx tsc --noEmit` resolves `import type { Book } from "@/models/book"` to `./src/models/book.ts` with zero errors.

</details>
