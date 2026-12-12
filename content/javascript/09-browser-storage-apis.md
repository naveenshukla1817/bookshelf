---
title: "19. Browser Storage & Web APIs"
order: 19
readTime: "4 min"
level: "Intermediate"
---

# Browser Storage & Web APIs

Why do beginners often accidentally save `"[object Object]"` into `localStorage`—and how can you trigger scroll animations or lazy-load images with zero laggy `scroll` event listeners?

## The Mental Model: Browser-Provided Power Tools

Modern browsers include native, battle-tested APIs for persistence (`localStorage`), URL manipulation (`URL` & `URLSearchParams`), and viewport visibility (`IntersectionObserver`).

## Persistent Key-Value Storage

`localStorage` only stores **strings**! Always pass objects through `JSON.stringify` going in and `JSON.parse` inside a `try/catch` coming out.

```javascript
const state = { book: "javascript", done: ["01-basics"] };
localStorage.setItem("cs_state", JSON.stringify(state));

function getState() {
  try {
    return JSON.parse(localStorage.getItem("cs_state") || "{}");
  } catch {
    return {};
  }
}
```

## Safe URL & Query String Parsing

Stop slicing strings with `.split("?")`! Use the built-in `URL` and `URLSearchParams` APIs, which handle URL encoding automatically.

```javascript
const url = new URL(window.location.href);
url.searchParams.set("category", "Web Dev");
url.searchParams.set("page", "2");
console.log(url.toString());
```

## Smooth Viewport Detection With `IntersectionObserver`

Listening to `window.addEventListener("scroll", ...)` fires dozens of times per second. `IntersectionObserver` wakes up *only* when an element crosses into view:

```javascript
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);  // stop watching once revealed
    }
  }
}, { threshold: 0.25 });

document.querySelectorAll(".reveal-card").forEach((el) => observer.observe(el));
```

## Watch Out: `localStorage` Throws in Private Modes / Full Quotas

`localStorage` is synchronous, limited (~5 MB), and can throw `QuotaExceededError` or `SecurityError` in strict privacy contexts. Always wrap reads/writes in `try / catch`.

## Key Takeaways

- `localStorage` only stores strings—always serialize with `JSON.stringify` and guard `JSON.parse` and `setItem` inside `try / catch`.
- Use `URL` and `URLSearchParams` to parse, read, and update query strings cleanly with automatic encoding.
- Prefer `IntersectionObserver` over `scroll` event listeners for viewport visibility checks and lazy-loading without main-thread jank.

## Related Chapters

- [Browser APIs Part 2](/book/javascript/browser-apis-part-2)
- [Error Handling & Debugging](/book/javascript/05-error-handling-debugging)
- [HTML Browser APIs](/book/html/12-browser-apis)

## Practice

1. Build a reading-progress helper with `saveChapter(book, slug)` and `getCompleted(book)` backed by `localStorage`.
2. Parse `"?q=async%20await&level=intermediate"` using `URLSearchParams`, read `q`, and update `level` to `"advanced"`.
3. Use `IntersectionObserver` to log `"Entered view"` when a footer element scrolls 50% into the viewport.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const KEY = "reading_progress";

export function getCompleted(book) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}");
    return all[book] ?? [];
  } catch {
    return [];
  }
}

export function saveChapter(book, slug) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}");
    const list = new Set(all[book] ?? []);
    list.add(slug);
    all[book] = [...list];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch (err) {
    console.warn("Could not save progress:", err);
  }
}
```

Wrapping both read and write in `try / catch` handles corrupt JSON and `QuotaExceededError`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const params = new URLSearchParams("?q=async%20await&level=intermediate");
console.log(params.get("q")); // "async await"

params.set("level", "advanced");
console.log(params.toString()); // "q=async+await&level=advanced"
```

`URLSearchParams` automatically decodes `%20` when reading and encodes updated values on output.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const footer = document.querySelector("footer");

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        console.log("Entered view");
      }
    }
  },
  { threshold: 0.5 }
);

if (footer) observer.observe(footer);
```

Setting `threshold: 0.5` triggers the callback once at least 50% of `footer` is visible inside the viewport.

</details>
