---
title: "25. HTML5 Browser APIs"
order: 25
readTime: "3 min"
level: "Advanced"
---

# HTML5 Browser APIs

How does a dark-mode toggle or reading-progress tracker remember your state across page refreshes without a backend database—and how do web apps support drag-and-drop or clipboard copy natively?

## The Mental Model: Built-In Superpowers Attached to HTML Pages

HTML5 isn't just tags—it unlocks browser APIs for client-side storage (`localStorage`), URL history (`History API`), clipboard access, geolocation, and native drag-and-drop.

## Persistent Storage (`localStorage` & `sessionStorage`)

```html
<button id="toggle-theme" type="button">Toggle Theme</button>

<script>
  const btn = document.getElementById("toggle-theme");
  const saved = localStorage.getItem("theme") || "dark";
  document.documentElement.dataset.theme = saved;

  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  });
</script>
```

- `localStorage` survives closing the browser.
- `sessionStorage` clears automatically when that tab closes.

## Clipboard & Drag-and-Drop

```html
<div id="dropzone" tabindex="0">Drop a file or drag an item here</div>

<script>
  async function copySnippet(text) {
    await navigator.clipboard.writeText(text);  // requires HTTPS or localhost
  }

  const zone = document.getElementById("dropzone");
  zone.addEventListener("dragover", (e) => e.preventDefault());  // required to allow drop!
  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    const files = [...e.dataTransfer.files];
    console.log("Dropped files:", files.map((f) => f.name));
  });
</script>
```

## Watch Out: Secrets in `localStorage` & Forgetting `dragover`

1. Never store auth secrets or sensitive personal data in `localStorage`—any script on the page can read it.
2. In native Drag & Drop, forgetting `e.preventDefault()` inside `dragover` causes the browser to **silently block** the `drop` event!

## Key Takeaways

- `localStorage` persists key-value strings across browser restarts, whereas `sessionStorage` clears automatically when the tab closes.
- `navigator.clipboard.writeText()` enables one-click copying on `https://` or `localhost` origins.
- Native Drag and Drop requires calling `e.preventDefault()` inside the `dragover` listener, or the `drop` event will never fire.
- Never store authentication tokens or sensitive user secrets in `localStorage`, because any page script can read it.

## Related Chapters

- [Service Workers & PWAs](/book/html/service-workers-pwa)
- [Web Workers & Publishing](/book/html/workers-publishing)
- [DOM & Events](/book/javascript/04-dom-events)

## Practice

1. Build a mini "Last Visited Chapter" saver using `localStorage` and `JSON.stringify` / `JSON.parse`.
2. Add a "Copy Code" button powered by `navigator.clipboard.writeText` with a `"Copied!"` feedback state.
3. Build a drag-and-drop zone that displays the name and size (in KB) of any dropped file.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```js
const lastVisit = { slug: "12-browser-apis", visitedAt: new Date().toISOString() };
localStorage.setItem("codeshelf:last", JSON.stringify(lastVisit));

const saved = JSON.parse(localStorage.getItem("codeshelf:last") || "null");
if (saved) console.log("Resume:", saved.slug);
```

Because Web Storage only stores strings, `JSON.stringify` and `JSON.parse` serialize structured objects cleanly.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```js
copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(codeBlock.textContent);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy Code"), 1500);
});
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```js
zone.addEventListener("dragover", (e) => e.preventDefault());
zone.addEventListener("drop", (e) => {
  e.preventDefault();
  const list = [...e.dataTransfer.files]
    .map((f) => `${f.name} (${(f.size / 1024).toFixed(1)} KB)`)
    .join(", ");
  output.textContent = list || "No files dropped.";
});
```

</details>
