---
title: "24. Scripts, Templates & Web Components"
order: 24
readTime: "10 min"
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

## Practice

1. Build a `<template>` for a task row (`checkbox` + `label`) and clone 3 items dynamically with JavaScript.
2. Create a `<skill-card>` Web Component with Shadow DOM that reads `data-name` and `data-level` attributes.
3. Load an ES module script cleanly using `<script type="module" src="app.js"></script>`.
