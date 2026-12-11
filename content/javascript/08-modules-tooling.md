---
title: "16. ES Modules & Modern Tooling"
order: 16
readTime: "9 min"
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

## Practice

1. Split a calculator script into `math.js` (named exports `add`, `multiply`) and `app.js` that imports them.
2. Lazy-load a secondary module inside a button click handler using `await import(...)`.
3. Inspect a `package.json` file and identify `"scripts"`, `"dependencies"`, and `"devDependencies"`.
