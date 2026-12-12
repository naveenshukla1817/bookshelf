---
title: "18. Tooling: Vite, ESLint, Prettier & TypeScript Intro"
order: 18
readTime: "4 min"
level: "Intermediate"
---

# Tooling: Vite, ESLint, Prettier & TypeScript Intro

Why can modern projects import CSS, JSON, or TypeScript files directly inside `.js` with instant Hot Module Replacement—and why do teams run **both** ESLint and Prettier instead of just one?

## The Mental Model: Your Automated Quality & Packaging Factory

Writing raw `.js` files works for small demos, but real apps need fast local feedback, consistent code style, bug detection, and compact production bundles. **Vite** powers the dev server and production build, **ESLint** catches logic bugs, **Prettier** enforces formatting, and **TypeScript** adds a compile-time safety net over JavaScript.

## Dev Servers & Vite Bundling

Older bundlers rebuilt your entire app on every save. **Vite** serves native ES Modules directly to the browser during development for sub-second updates (HMR), then uses Rollup under the hood when you run `npm run build` to minify, tree-shake dead code, and hash filenames for production caching:

```bash
npm create vite@latest my-app -- --template vanilla
cd my-app
npm install
npm run dev     # Instant dev server with HMR
npm run build   # Outputs optimized static files into dist/
```

## ESLint vs. Prettier (Bugs vs. Style)

People often confuse ESLint and Prettier—they solve **different problems**:

| Tool | Primary Job | Example Catch |
| :--- | :--- | :--- |
| **ESLint** | Logic bugs & bad practices | Unused variables, `===` instead of `==`, unreachable code |
| **Prettier** | Mechanical formatting | Semicolons, indentation, line wrapping, quote style |

Keep ESLint focused on code quality rules and let Prettier handle formatting (with `eslint-config-prettier` so they never argue over spaces!). Always commit `package-lock.json` to **Git** and add `node_modules/` and `dist/` to `.gitignore` so teammates install identical dependency trees.

## Why TypeScript Sits on Top of JavaScript

**TypeScript** is valid JavaScript plus optional **static type annotations** that vanish completely when compiled to `.js` for the browser. Instead of discovering `Cannot read properties of undefined (reading 'toUpperCase')` in production, TypeScript flags the mismatch right inside your editor:

```typescript
interface Book {
  id: number;
  title: string;
  rating?: number; // optional property
}

function formatTitle(book: Book): string {
  return `${book.title.toUpperCase()} (${book.rating ?? "Unrated"})`;
}

// TypeScript catches typos BEFORE code ever runs:
// formatTitle({ id: 1, titel: "JS" }); // Error: 'titel' does not exist in type 'Book'
```

## Watch Out: Committing `node_modules/` or Fighting Formatter Rules

Never push `node_modules/` (thousands of megabytes!) to Git—it belongs in `.gitignore`. Likewise, avoid adding ESLint formatting rules that contradict Prettier, which creates infinite save-loop diffs.

## Key Takeaways

- **Vite** serves native ES Modules during `npm run dev` for instant Hot Module Replacement and uses Rollup in `npm run build` to bundle and minify `dist/`.
- **ESLint** catches logic bugs and anti-patterns while **Prettier** handles mechanical formatting—pair them with `eslint-config-prettier` so rules never clash.
- Always commit `package-lock.json` and ignore `node_modules/`, `dist/`, and `.env` in `.gitignore`.
- **TypeScript** adds static type checks over JavaScript that catch typos and missing properties before code ever runs.

## Related Chapters

- [ES Modules & Modern Tooling](/book/javascript/08-modules-tooling)
- [Node.js & npm](/book/javascript/nodejs-npm)
- [TypeScript Setup & tsc](/book/typescript/01-setup-tsc)

## Practice

1. Scaffold a vanilla JS app with `npm create vite@latest`, run `npm run build`, and inspect the minified output in `dist/`.
2. Create a `.gitignore` file ignoring `node_modules/`, `dist/`, and `.env`, then inspect `git status`.
3. Take a JavaScript function accepting a user object and rewrite its parameter and return types in a `.ts` file using a `User` `interface`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
npm create vite@latest my-vite-app -- --template vanilla
cd my-vite-app
npm install
npm run build
```

Inspecting `dist/assets/` reveals hashed filenames (for long-term browser caching) and minified, tree-shaken JavaScript bundles.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```gitignore
node_modules/
dist/
.env
```

After saving `.gitignore`, run `git status`—`node_modules/`, `dist/`, and `.env` no longer appear under untracked files, keeping secrets and generated artifacts out of Git history.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
interface User {
  id: number;
  name: string;
  role?: "admin" | "reader";
}

function formatUserBadge(user: User): string {
  return `${user.name} (${user.role ?? "reader"})`;
}

console.log(formatUserBadge({ id: 1, name: "Asha" }));
```

TypeScript checks both required properties (`id`, `name`) and the return type (`string`) at compile time.

</details>
