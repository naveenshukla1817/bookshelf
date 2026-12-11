---
title: "18. Strict tsconfig.json Mastery"
order: 18
readTime: "9 min"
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

## Practice

1. Enable `"noUncheckedIndexedAccess": true` in a project and fix the resulting `T | undefined` checks on `arr[0]` and `dict[key]`.
2. Test `"exactOptionalPropertyTypes": true` with `{ timeout?: number }` and see why `{ timeout: undefined }` becomes an error unless written `timeout?: number | undefined`.
3. Configure `"paths": { "@/*": ["./src/*"] }` and verify `tsc --noEmit` resolves `@/models/book` cleanly.
