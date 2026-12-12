---
title: "24. Scripts, Templates & Web Components"
order: 24
readTime: "4 min"
level: "Advanced"
---

# Scripts, Templates & Web Components

How can you store reusable HTML cards inside a page that stay completely invisible until cloned—and how can you invent your own native HTML tags like `<book-badge>` that work across any framework?

## The Mental Model: Inert Blueprints & Self-Contained Custom Tags

HTML gives you `<template>` to hold inactive DOM blueprints (images inside `<template>` don't even download until cloned!) and **Web Components** (`customElements.define` + Shadow DOM) to package markup, CSS, and JS into portable custom tags.

## Cloning `<template>` Blueprints Safely

```html
<ul id="book-list"></ul>

<template id="book-row">
  <li class="row">
    <strong class="title"></strong>
    <span class="tag"></span>
  </li>
</template>

<script>
  const tpl = document.getElementById("book-row");
  const list = document.getElementById("book-list");

  const books = [{ title: "Python", tag: "PY" }, { title: "C++", tag: "C++" }];
  for (const b of books) {
    const clone = tpl.content.cloneNode(true);
    clone.querySelector(".title").textContent = b.title;
    clone.querySelector(".tag").textContent = b.tag;
    list.appendChild(clone);
  }
</script>
```

Using `cloneNode(true)` + `.textContent` avoids dangerous `innerHTML` string concatenation and completely blocks XSS injection!

## Custom Elements With Shadow DOM

```html
<status-pill label="Mastered"></status-pill>

<script>
  class StatusPill extends HTMLElement {
    connectedCallback() {
      const shadow = this.attachShadow({ mode: "open" });
      const label = this.getAttribute("label") || "New";
      shadow.innerHTML = `
        <style>
          span { display:inline-block; padding:3px 10px; border-radius:999px;
                 background:#065f46; color:#a7f3d0; font:600 12px sans-serif; }
        </style>
        <span></span>
      `;
      shadow.querySelector("span").textContent = label;
    }
  }
  customElements.define("status-pill", StatusPill);
</script>
```

## Watch Out: Missing Hyphen in Custom Element Names

Writing `customElements.define("pill", ...)` throws a `SyntaxError`! Custom element tag names **must contain at least one hyphen** (like `status-pill`) so browsers never confuse them with future built-in HTML tags.

## Key Takeaways

- `<template>` stores inert HTML fragments that do not render or fetch nested images until cloned into the live DOM via `tpl.content.cloneNode(true)`.
- Populating cloned nodes with `.textContent` instead of `innerHTML` prevents Cross-Site Scripting (XSS) injection.
- Custom Elements (`customElements.define`) paired with Shadow DOM encapsulate markup and scoped `<style>` rules inside reusable HTML tags.
- Custom element tag names **must** contain a hyphen (e.g., `skill-card`), otherwise the browser throws a `SyntaxError`.

## Related Chapters

- [Modern HTML Elements](/book/html/modern-html-elements)
- [Head Metadata & Script Loading](/book/html/06-head-metadata)
- [DOM & Events](/book/javascript/04-dom-events)

## Practice

1. Build a `<template>` for a task row (`checkbox` + `label`) and clone 3 items dynamically with JavaScript.
2. Create a `<skill-card>` Web Component with Shadow DOM that reads `data-name` and `data-level` attributes.
3. Load an ES module script cleanly using `<script type="module" src="app.js"></script>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<ul id="tasks"></ul>
<template id="task-tpl">
  <li><label><input type="checkbox" /> <span class="text"></span></label></li>
</template>
<script>
  const tpl = document.getElementById("task-tpl");
  const list = document.getElementById("tasks");
  ["Write HTML", "Add CSS", "Test a11y"].forEach((task) => {
    const row = tpl.content.cloneNode(true);
    row.querySelector(".text").textContent = task;
    list.appendChild(row);
  });
</script>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<skill-card data-name="HTML5" data-level="Advanced"></skill-card>
<script>
  class SkillCard extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>div{border:1px solid #3f3f46;padding:8px;border-radius:8px}</style><div><strong></strong> — <span></span></div>`;
      root.querySelector("strong").textContent = this.dataset.name || "";
      root.querySelector("span").textContent = this.dataset.level || "";
    }
  }
  customElements.define("skill-card", SkillCard);
</script>
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<script type="module" src="app.js"></script>
```

Module scripts are automatically deferred (never block HTML parsing), run in strict mode, and support `import`/`export` syntax when served over `http://` or `https://`.

</details>
