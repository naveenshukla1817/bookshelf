---
title: "17. Modules, .d.ts Files & @types"
order: 17
readTime: "4 min"
level: "Advanced"
---

# Modules, .d.ts Files & @types

Why does importing a third-party JavaScript library sometimes throw `Could not find a declaration file`, and how do `.d.ts` files and `import type` keep bundlers and `tsc` happy?

## The Mental Model: Header Files for JavaScript Packages

A **`.d.ts` declaration file** contains *only* TypeScript types—no executable JavaScript. Just like C header files describe compiled libraries, `.d.ts` files tell `tsc` the shapes exported by plain `.js` packages from npm or global scripts.

## `import type` and `@types/*` Packages

When importing interfaces or type aliases, use **`import type`** (or inline `import { type Book }`). That guarantees bundlers and `isolatedModules` erase the import completely instead of emitting dead runtime `require` calls:

```typescript
// Erased completely at compile time — zero runtime bundle cost!
import type { Book, Author } from "./models.js";
import { saveBook, type SaveOptions } from "./storage.js";
```

When an npm package is written in plain JavaScript without bundled `.d.ts` files, install its community types from **DefinitelyTyped** (`@types/*`):

```bash
npm install express
npm install -D @types/express
```

## Writing Ambient `.d.ts` & Module Augmentation

If a small untyped library has no `@types` package, or you import non-JS assets (`.svg`, `.css`), declare them in `src/env.d.ts`:

```typescript
// src/env.d.ts — ambient declarations (include in tsconfig "include")
declare module "*.svg" {
  const src: string;
  export default src;
}

declare module "legacy-slugify" {
  export function slugify(text: string): string;
}

// Module augmentation: extend an existing library's types (e.g. Express Request)
import "express";
declare module "express-serve-static-core" {
  interface Request {
    requestId?: string;
  }
}
```

| File / Syntax | Purpose | Emits Runtime JS? |
| :--- | :--- | :---: |
| `import type { Foo }` | Type-only import | **No** |
| `@types/pkg` | Community `.d.ts` definitions | **No** |
| `declare module "*.css"` | Ambient asset/package types | **No** |
| `declare global { ... }` | Add properties to `window` / `process.env` | **No** |

## Watch Out: Putting Top-Level `import` Inside an Ambient Script File

In a `.d.ts` file without any `import`/`export`, `declare global` isn't needed—everything is global. The moment you add `import "express"` at the top, the file becomes an ES module, so global additions must be wrapped inside `declare global { ... }`!

## Key Takeaways

- `.d.ts` declaration files describe the types of plain JavaScript modules without emitting any runtime JavaScript.
- Use `import type` (or inline `type` specifiers) so type-only imports are cleanly erased by `tsc` and bundlers.
- Install `@types/*` packages for untyped npm libraries, or write ambient `declare module` and `declare global` augmentations for assets and custom fields.

## Related Chapters

- [08. interface vs type Aliases](/book/typescript/08-interface-vs-type)
- [18. Strict tsconfig.json Mastery](/book/typescript/18-tsconfig-strictness)
- [Vite, ESLint & TypeScript Tooling](/book/javascript/tooling-vite-eslint-ts)

## Practice

1. Convert an existing `import { User } from "./types"` to `import type { User }` and enable `"verbatimModuleSyntax": true` to see how `tsc` enforces type-only imports.
2. Create `src/globals.d.ts` declaring a `.png` module wildcard and verify importing `"./logo.png"` resolves as `string`.
3. Augment `ImportMetaEnv` or `NodeJS.ProcessEnv` to strongly type a custom `API_BASE_URL` environment variable.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
import type { User } from "./types.js";
```

With `"verbatimModuleSyntax": true`, `tsc` errors if a type-only symbol is imported without `type`, ensuring bundlers never keep dead runtime imports.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
// src/globals.d.ts
declare module "*.png" {
  const src: string;
  export default src;
}
```

Once `src/globals.d.ts` is included in `tsconfig.json`, `import logo from "./logo.png"` infers `logo: string`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
// src/env.d.ts
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      API_BASE_URL: string;
    }
  }
}

export {};
```

Adding `export {};` makes `env.d.ts` a module so `declare global` augments `NodeJS.ProcessEnv` cleanly.

</details>
