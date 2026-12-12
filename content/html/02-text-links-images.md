---
title: "05. Text, Links & Images"
order: 5
readTime: "4 min"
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

## Key Takeaways

- Maintain a logical heading outline (`<h1>` -> `<h2>` -> `<h3>`) without skipping levels so both readers and screen readers can scan the document.
- Always pair `target="_blank"` on external `<a>` links with `rel="noopener noreferrer"` and use descriptive link text instead of "Click here".
- Every meaningful `<img>` needs descriptive `alt` text (or `alt=""` if purely decorative) plus explicit `width` and `height` to prevent Cumulative Layout Shift (CLS).

## Related Chapters

- [Paths & Special Links](/book/html/paths-links)
- [Responsive Images](/book/html/08-responsive-images)
- [Text Semantics](/book/html/text-semantics)

## Practice

1. Create a mini article with one `<h1>`, two `<h2>` sections, and a jump link at the top that scrolls straight to the second section.
2. Wrap an `<img>` inside `<figure>` with explicit `width`, `height`, meaningful `alt`, and a `<figcaption>`.
3. Add an external link that opens safely in a new tab using `rel="noopener noreferrer"`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Give the second `<h2>` an `id` and point a fragment anchor (`href="#part-two"`) at it:

```html
<article>
  <h1>Web Typography Basics</h1>
  <p><a href="#part-two">Jump to Line Length</a></p>

  <h2>Choosing a Scale</h2>
  <p>Keep heading steps consistent from h1 down to h3.</p>

  <h2 id="part-two">Line Length</h2>
  <p>Aim for 55 to 75 characters per line for comfortable reading.</p>
</article>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<figure>
  <img
    src="images/dom-tree.png"
    alt="Tree diagram showing html branching into head and body nodes"
    width="640"
    height="360"
  />
  <figcaption>Figure 1: Every tag becomes a node in the DOM tree.</figcaption>
</figure>
```

Explicit `width` and `height` let the browser reserve the `16:9` aspect ratio box before the image loads.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<a href="https://html.spec.whatwg.org/" target="_blank" rel="noopener noreferrer">
  Read the WHATWG HTML Living Standard
</a>
```

`rel="noopener noreferrer"` severs `window.opener` access so the external page cannot redirect or inspect your original tab.

</details>
