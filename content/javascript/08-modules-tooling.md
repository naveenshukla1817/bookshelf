---
title: "16. ES Modules & Modern Tooling"
order: 16
readTime: "3 min"
level: "Intermediate"
---

# ES Modules & Modern Tooling

Why did putting `<script src="a.js">` and `<script src="b.js">` in the wrong order used to crash websites—and how do ES Modules let you split 50 files cleanly without global variable collisions?

## The Mental Model: Sealed Scopes With Explicit Doors

Before ES Modules (`import` / `export`), every script dumped variables onto the global `window` object! Now each `.js` file is an isolated room: nothing leaves unless explicitly `export`ed, and dependencies declare exactly what they `import`.

## Named vs. Default Exports

```javascript
// storage.js
export const STORAGE_KEY = "codeshelf_progress";

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function clearProgress() {
  localStorage.removeItem(STORAGE_KEY);
}
```

```javascript
// main.js
import clearProgress, { STORAGE_KEY, loadProgress } from "./storage.js";

console.log(STORAGE_KEY, loadProgress());
```

Prefer **named exports** across team projects—renaming a symbol updates imports consistently and enables better tree-shaking (removing unused code during builds).

## Code Splitting With Dynamic `import()`

```javascript
document.getElementById("open-chart").addEventListener("click", async () => {
  const { renderChart } = await import("./heavy-chart.js");  // fetched only on click!
  renderChart();
});
```

## Watch Out: Missing `.js` Extension or `"type": "module"`

In browsers and native Node.js ESM (`"type": "module"` in `package.json`), relative imports **must include the file extension** (`./storage.js`, not `./storage`) unless a bundler like Next.js or Vite resolves extensions for you.

## Key Takeaways

- ES Modules give every `.js` file its own isolated scope, sharing values only through explicit `export` and `import` statements.
- Prefer **named exports** for clearer refactoring, IDE autocomplete, and bundler tree-shaking.
- Use dynamic `await import("./feature.js")` to lazy-load heavy modules on demand instead of upfront.
- In native browser and Node.js ESM (`"type": "module"`), relative imports must include the `.js` file extension.

## Related Chapters

- [Node.js & npm](/book/javascript/nodejs-npm)
- [Tooling: Vite, ESLint, Prettier & TypeScript Intro](/book/javascript/tooling-vite-eslint-ts)
- [Capstone: Interactive Bookshelf & Todo App](/book/javascript/capstone-bookshelf-todo)

## Practice

1. Split a calculator script into `math.js` (named exports `add`, `multiply`) and `app.js` that imports them.
2. Lazy-load a secondary module inside a button click handler using `await import(...)`.
3. Inspect a `package.json` file and identify `"scripts"`, `"dependencies"`, and `"devDependencies"`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
// math.js
export const add = (a, b) => a + b;
export const multiply = (a, b) => a * b;
```

```javascript
// app.js
import { add, multiply } from "./math.js";

console.log(add(2, 3), multiply(4, 5)); // 5 20
```

Remember to include `"type": "module"` in `package.json` (in Node) or `<script type="module" src="app.js"></script>` (in HTML).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
document.querySelector("#export-btn").addEventListener("click", async () => {
  const { exportCsv } = await import("./csv-export.js");
  exportCsv();
});
```

`await import(...)` returns a Promise resolving to the module's exports only when the user clicks the button.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In a typical `package.json`:
- `"scripts"`: Terminal shortcuts run with `npm run <name>` (e.g., `"dev"`, `"build"`, `"test"`).
- `"dependencies"`: Runtime libraries shipped with your production app (e.g., `react`, `zod`).
- `"devDependencies"`: Development-only tools like `vite`, `eslint`, `prettier`, or `vitest` that are not needed in production runtime.

</details>
