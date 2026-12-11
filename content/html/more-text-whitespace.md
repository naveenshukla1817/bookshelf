---
title: "04. More Text Elements & Whitespace"
order: 4
readTime: "7 min"
level: "Beginner"
---

# More Text Elements & Whitespace

Why can you press `Enter` five times and hit the `Spacebar` twenty times inside an HTML paragraph—yet the browser still renders a single space on one line?

## The Mental Model: HTML Collapses Whitespace, Tags Control Structure

In HTML, consecutive spaces, tabs, and line breaks inside source code are treated as a **single space**. This lets you indent your HTML cleanly for readability without accidentally pushing words across the screen. When you actually want preserved formatting, quoted sources, or editorial edits, you use dedicated semantic elements.

## Preserving Formatting & Writing Comments

- **`<pre>`**: Preformatted text. Preserves every space, indent, and newline—often paired with `<code>` for multi-line code blocks.
- **`<!-- comment -->`**: Invisible to visitors and screen readers (though still visible in View Source), used to leave notes for teammates or temporarily disable markup.

```html
<!-- Multi-line code sample using pre + code -->
<pre><code>function greet(name) {
  return `Hello, ${name}!`;
}</code></pre>
```

## Quotations, Edits & Fine Print

HTML provides specialized inline and block elements for citations, document revisions, and legal notes:

| Element | Purpose | Visual Default |
| :--- | :--- | :--- |
| `<q>` | Short inline quotation (auto-adds quotes) | `"quoted text"` |
| `<cite>` | Title of a creative work (book, film, paper) | *Italic* |
| `<del>` | Deleted or outdated text | ~~Strikethrough~~ |
| `<ins>` | Newly inserted text | <u>Underline</u> |
| `<s>` | No longer accurate (e.g., old price) | ~~Strikethrough~~ |
| `<small>` | Side comments, copyright, legal fine print | Smaller font |
| `<address>` | Contact info for the nearest `<article>` or `<body>` | *Italic block* |

```html
<article>
  <h2>Annual Report Update</h2>
  <p>
    As noted in <cite>Web Standards Weekly</cite>,
    <q>semantic markup outlives visual trends.</q>
  </p>

  <p>
    Ticket price: <s>$49</s> <strong>$29</strong>.
    Deadline extended from <del>May 1</del> <ins>May 15</ins>.
  </p>

  <footer>
    <address>
      Written by <a href="mailto:editor@codeshelf.dev">editor@codeshelf.dev</a>
    </address>
    <p><small>&copy; 2026 CodeShelf Press. All rights reserved.</small></p>
  </footer>
</article>
```

## Watch Out: Using `<br>` or `&nbsp;` to Build Layout Spacing

Never stack `<br><br><br>` or `&nbsp;&nbsp;&nbsp;` to create gaps between sections or indent paragraphs. That pollutes screen readers with awkward pauses and breaks responsive layouts on mobile—use CSS `margin` and `padding` instead, reserving `<br>` strictly for poetry or postal addresses.

## Practice

1. Build a changelog snippet showing an old price (`<s>`), a corrected date (`<del>` + `<ins>`), and a short quote (`<q>`) referencing a book title (`<cite>`).
2. Add a `<pre><code>` block displaying an indented 4-line Python or JavaScript function and verify whitespace is preserved.
3. Wrap your page's contact email and street location in `<address>` inside `<footer>`, plus a `<small>` copyright line.
