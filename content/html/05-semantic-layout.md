---
title: "10. Semantic Structure"
order: 10
readTime: "4 min"
level: "Intermediate"
---

# Semantic Structure

Why is a page built entirely with `<div class="header">`, `<div class="nav">`, and `<div class="footer">` invisible to screen-reader landmark shortcuts—even when it looks identical on screen?

## The Mental Model: Landmarks on a Map

Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`) act like labeled districts on a city map. Assistive tools let users jump directly to "Main content" or "Primary navigation" in one keystroke—something generic `<div>` tags can never offer.

```html
<body>
  <header>
    <a href="/">CodeShelf</a>
    <nav aria-label="Primary">
      <a href="/books">Books</a>
      <a href="/roadmap">Roadmap</a>
    </nav>
  </header>

  <main>
    <article>
      <h1>Understanding Semantic HTML</h1>
      <p>Meaningful structure improves SEO, accessibility and maintainability.</p>
      <section>
        <h2>Core Landmarks</h2>
        <p>Use one main element per document.</p>
      </section>
    </article>

    <aside aria-label="Related chapters">
      <h2>Up Next</h2>
      <p>Forms &amp; Inputs</p>
    </aside>
  </main>

  <footer>
    <p>&copy; 2026 CodeShelf</p>
  </footer>
</body>
```

```diagram
{
  "type": "tree",
  "title": "Semantic Page DOM & Landmark Hierarchy",
  "caption": "Landmark elements expose clear regions to assistive technology and keep document structure predictable.",
  "nodes": [
    { "id": "body", "label": "body", "x": 280, "y": 35, "tone": "default" },
    { "id": "header", "label": "header", "sub": "brand & nav", "x": 100, "y": 115, "tone": "accent" },
    { "id": "main", "label": "main", "sub": "unique content", "x": 280, "y": 115, "tone": "emerald" },
    { "id": "footer", "label": "footer", "sub": "copyright", "x": 460, "y": 115, "tone": "default" },
    { "id": "nav", "label": "nav", "sub": "aria-label", "x": 100, "y": 195, "tone": "amber" },
    { "id": "article", "label": "article", "sub": "self-contained", "x": 220, "y": 195, "tone": "emerald" },
    { "id": "aside", "label": "aside", "sub": "related links", "x": 350, "y": 195, "tone": "default" },
    { "id": "section", "label": "section", "sub": "h2 + topic", "x": 220, "y": 275, "tone": "accent" }
  ],
  "edges": [
    { "from": "body", "to": "header", "directed": true },
    { "from": "body", "to": "main", "directed": true, "tone": "accent" },
    { "from": "body", "to": "footer", "directed": true },
    { "from": "header", "to": "nav", "directed": true },
    { "from": "main", "to": "article", "directed": true, "tone": "accent" },
    { "from": "main", "to": "aside", "directed": true },
    { "from": "article", "to": "section", "directed": true }
  ]
}
```

## Choosing Between `<article>` and `<section>`

- **`<article>`**: Self-contained content that still makes total sense if syndicated or copied elsewhere (a blog post, product card, forum comment, or chapter).
- **`<section>`**: A thematic chapter or grouping inside a page, almost always paired with a heading (`<h2>`–`<h6>`).
- **`<main>`**: Unique primary content of the page—use **only one visible `<main>`** per document and never put it inside `<header>`, `<footer>`, or `<aside>`.

## Watch Out: Clickable `<div>` Buttons

Never write `<div onclick="openMenu()">Menu</div>`. A `<div>` cannot receive `Tab` focus, does not fire on `Enter` or `Space`, and is silent to screen readers. Always use `<button type="button">` for actions and `<a href="...">` for navigation.

## Key Takeaways

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`) let screen-reader users jump directly to key page regions.
- Use `<article>` for standalone, redistributable content and `<section>` for thematic subsections with a heading.
- Include only **one visible `<main>`** per page, and label multiple `<nav>` regions with distinct `aria-label` values.
- Never fake buttons with `<div onclick>`; use `<button type="button">` for actions and `<a href="...">` for navigation.

## Related Chapters

- [Accessibility Foundations](/book/html/10-accessibility)
- [Accessibility Part 2: WCAG & Testing](/book/html/accessibility-part-2)
- [Text Semantics](/book/html/text-semantics)

## Practice

1. Convert a `<div>`-soup layout (`div.top`, `div.menu`, `div.content`, `div.sidebar`, `div.bottom`) into proper semantic HTML5 landmarks.
2. Add `aria-label` to distinguish two `<nav>` blocks on the same page (Primary vs. Footer).
3. Inspect your page's Accessibility Tree in Chrome/Edge DevTools to verify each landmark appears.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<body>
  <header>Site Brand</header>
  <nav aria-label="Primary">...</nav>
  <main>
    <article><h1>Main Story</h1></article>
    <aside><h2>Related</h2></aside>
  </main>
  <footer>&copy; 2026</footer>
</body>
```

Replacing generic `<div>` wrappers with landmark elements creates native ARIA landmark roles (`banner`, `navigation`, `main`, `complementary`, `contentinfo`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<header>
  <nav aria-label="Primary">...</nav>
</header>
<footer>
  <nav aria-label="Footer">...</nav>
</footer>
```

Screen-reader landmark menus now announce **"Primary navigation"** and **"Footer navigation"** instead of two indistinguishable "navigation" regions.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

In Chrome/Edge DevTools, open **Elements**, select `<body>` or `<main>`, and switch to the **Accessibility** side pane (toggle "Enable full-page accessibility tree" if available). You will see `RootWebArea` containing `banner`, `navigation`, `main`, `complementary`, and `contentinfo` landmarks.

</details>
