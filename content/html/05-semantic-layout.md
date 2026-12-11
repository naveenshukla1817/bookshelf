---
title: "10. Semantic Structure"
order: 10
readTime: "8 min"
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

## Choosing Between `<article>` and `<section>`

- **`<article>`**: Self-contained content that still makes total sense if syndicated or copied elsewhere (a blog post, product card, forum comment, or chapter).
- **`<section>`**: A thematic chapter or grouping inside a page, almost always paired with a heading (`<h2>`–`<h6>`).
- **`<main>`**: Unique primary content of the page—use **only one visible `<main>`** per document and never put it inside `<header>`, `<footer>`, or `<aside>`.

## Watch Out: Clickable `<div>` Buttons

Never write `<div onclick="openMenu()">Menu</div>`. A `<div>` cannot receive `Tab` focus, does not fire on `Enter` or `Space`, and is silent to screen readers. Always use `<button type="button">` for actions and `<a href="...">` for navigation.

## Practice

1. Convert a `<div>`-soup layout (`div.top`, `div.menu`, `div.content`, `div.sidebar`, `div.bottom`) into proper semantic HTML5 landmarks.
2. Add `aria-label` to distinguish two `<nav>` blocks on the same page (Primary vs. Footer).
3. Inspect your page's Accessibility Tree in Chrome/Edge DevTools to verify each landmark appears.
