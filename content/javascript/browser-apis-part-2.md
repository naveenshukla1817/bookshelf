---
title: "20. Browser APIs Part 2"
order: 20
readTime: "5 min"
level: "Advanced"
---

# Browser APIs Part 2

How does a Single-Page App update your browser's URL bar without triggering a full page reload—and how do smooth 60fps animations avoid stuttering when `setInterval` falls behind?

## The Mental Model: Specialized Engines Inside the Browser

Beyond `localStorage` and `IntersectionObserver`, browsers expose dedicated subsystems for tab-scoped state (`sessionStorage`), large structured databases (`IndexedDB`), URL history (`History API`), layout/DOM change observers, and frame-synchronized rendering (`requestAnimationFrame`).

## `sessionStorage` & `IndexedDB` Basics

While `localStorage` persists across browser restarts (and holds ~5MB of strings), **`sessionStorage`** shares the exact same API (`setItem` / `getItem`) but clears automatically when the tab closes—ideal for multi-step form drafts.

For large datasets, offline caches, or binary blobs (hundreds of MBs), use asynchronous **`IndexedDB`**:

```javascript
const request = indexedDB.open("CodeShelfDB", 1);

request.onupgradeneeded = (event) => {
  const db = event.target.result;
  db.createObjectStore("books", { keyPath: "id" });
};

request.onsuccess = (event) => {
  const db = event.target.result;
  const tx = db.transaction("books", "readwrite");
  tx.objectStore("books").put({ id: 1, title: "Deep JS", progress: 80 });
};
```

## Client-Side Routing with the `History API`

Calling `history.pushState()` changes the URL and adds a browser history entry **without** making a network request; listening to `window`'s `popstate` event handles the Back/Forward buttons:

```javascript
function navigate(path) {
  history.pushState({ path }, "", path);
  renderRoute(path);
}

window.addEventListener("popstate", (event) => {
  renderRoute(event.state?.path ?? location.pathname);
});
```

## `ResizeObserver`, `MutationObserver` & `requestAnimationFrame`

- **`ResizeObserver`**: Fires whenever a specific element's box dimensions change (great for responsive charts inside split panels—no `window.resize` polling needed!).
- **`MutationObserver`**: Watches DOM subtrees for added/removed nodes or attribute changes (useful for building extensions or auto-highlighting injected content).
- **`requestAnimationFrame` (`rAF`)**: Schedules visual updates right before the browser's next repaint (~60–120fps) and pauses automatically in background tabs:

```javascript
const box = document.querySelector("#card");
new ResizeObserver(([entry]) => {
  const width = Math.round(entry.contentRect.width);
  box.dataset.layout = width < 400 ? "compact" : "wide";
}).observe(box);

let x = 0;
function animate() {
  x = (x + 2) % 300;
  box.style.transform = `translateX(${x}px)`;
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
```

## Watch Out: Mutating Elements Inside a `MutationObserver` Callback

If your `MutationObserver` callback modifies the exact attribute or child node it is observing without guarding or calling `.disconnect()`, you can trigger an **infinite mutation loop** that locks up the tab! Also remember `pushState` requires your web server to fall back to `index.html` on direct page refreshes.

## Key Takeaways

- Use `sessionStorage` for tab-scoped drafts and `IndexedDB` for large structured datasets or offline caches.
- Combine `history.pushState()` with `window.addEventListener("popstate", ...)` to power SPA navigation without full page reloads.
- Use `ResizeObserver` for element dimension changes, `MutationObserver` for DOM subtree edits, and `requestAnimationFrame` for smooth 60–120fps animations.
- Guard `MutationObserver` callbacks against modifying the exact nodes/attributes they watch to avoid infinite mutation loops.

## Related Chapters

- [Browser Storage & Web APIs](/book/javascript/09-browser-storage-apis)
- [DOM Manipulation Deep Dive](/book/javascript/dom-manipulation-deep)
- [HTML Browser APIs](/book/html/12-browser-apis)

## Practice

1. Save a wizard form's temporary step data in `sessionStorage` and confirm it survives page refresh (`F5`) yet disappears in a new tab.
2. Build a two-route mini router (`/home`, `/books`) using `history.pushState` and `popstate`.
3. Use `ResizeObserver` on a `<textarea>` or resizable `<div>` to display its live pixel width and height.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
const DRAFT_KEY = "wizard_draft";

function saveDraft(stepData) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(stepData));
}

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}");
  } catch {
    return {};
  }
}
```

Reloading the current tab preserves `sessionStorage`, while opening a fresh tab starts with an empty session.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
const view = document.querySelector("#view");

function renderRoute(path) {
  view.textContent = path === "/books" ? "Books Catalog" : "Welcome Home";
}

function navigate(path) {
  history.pushState({ path }, "", path);
  renderRoute(path);
}

window.addEventListener("popstate", (e) => {
  renderRoute(e.state?.path ?? location.pathname);
});
```

`pushState` updates the URL bar without a network request, and `popstate` keeps Back/Forward navigation working.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
const box = document.querySelector("#resizable-note");
const sizeLabel = document.querySelector("#size-label");

const ro = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  sizeLabel.textContent = `${Math.round(width)}px × ${Math.round(height)}px`;
});

ro.observe(box);
```

`ResizeObserver` reports exact `contentRect` measurements whenever the element's layout box changes.

</details>
