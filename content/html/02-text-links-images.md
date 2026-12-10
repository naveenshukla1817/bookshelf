---
title: "03. Text, Links & Images"
order: 3
readTime: "8 min"
level: "Beginner"
---

# Text, Links & Images

Why does skipping directly from `<h1>` to `<h4>` confuse screen-reader users—and what happens when you forget the `alt` attribute on an `<img>`?

## The Mental Model: An Outline for Humans and Machines

Think of headings `<h1>` through `<h6>` like a book's table of contents: one `<h1>` for the main title, `<h2>` for major chapters, and `<h3>` for sub-sections. Screen-reader users literally jump across a page by listing its headings.

```html
<article>
  <h1>Building Your First Portfolio</h1>
  <p>A clean structure makes your work easy to scan.</p>

  <h2>Featured Projects</h2>
  <h3>CodeShelf Reader</h3>
  <p>Built with semantic HTML and modern CSS.</p>
</article>
```

## Hyperlinks (`<a>`)

The anchor tag `<a>` turns text or cards into clickable links using `href`.

```html
<!-- Internal navigation -->
<a href="/books">Browse Library</a>

<!-- External link opened safely in a new tab -->
<a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">
  MDN Web Docs
</a>

<!-- Jump to an element with id="practice" on the same page -->
<a href="#practice">Jump to Practice</a>
```

Always pair `target="_blank"` with `rel="noopener noreferrer"` so the newly opened site cannot manipulate your original tab via `window.opener`.

## Images (`<img>`) & Meaningful `alt` Text

```html
<figure>
  <img
    src="images/architecture.png"
    alt="Flowchart showing client request reaching server and database"
    width="800"
    height="450"
  />
  <figcaption>Figure 1: Standard request-response lifecycle.</figcaption>
</figure>
```

Setting `width` and `height` lets the browser reserve exact space *before* the image finishes downloading, preventing annoying page jumps!

## Watch Out: Bad `alt` Text and "Click Here" Links

- Never write `alt="image"` or `alt="photo.jpg"`. Describe what the image conveys (or set `alt=""` if it is purely decorative).
- Never write `<a href="...">Click here</a>`—write descriptive link text like `<a href="...">Read the Python chapter</a>` so screen readers make sense out of context.

## Practice

1. Create a mini article with one `<h1>`, two `<h2>` sections, and a jump link at the top that scrolls straight to the second section.
2. Wrap an `<img>` inside `<figure>` with explicit `width`, `height`, meaningful `alt`, and a `<figcaption>`.
3. Add an external link that opens safely in a new tab using `rel="noopener noreferrer"`.
