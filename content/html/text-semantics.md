---
title: "03. Text Semantics & Entities"
order: 3
readTime: "3 min"
level: "Beginner"
---

# Text Semantics & Entities

Why do `<strong>` and `<b>` look identical to your eyes—yet behave completely differently for a blind user's screen reader or a search engine?

## The Mental Model: Meaning Beats Appearance

HTML tags should describe **why** text is special, not just how it looks. Visual italics or bold can always be changed in CSS, whereas semantic tags carry meaning directly in the markup.

| Semantic Tag | Visual Default | Actual Meaning |
| :--- | :--- | :--- |
| `<strong>` | Bold | Serious importance or urgency |
| `<em>` | Italic | Spoken stress / emphasis that changes sentence meaning |
| `<mark>` | Yellow highlight | Highlighted reference (e.g., search match) |
| `<code>` | Monospace | Inline code snippet |
| `<kbd>` | Monospace | Keyboard shortcut (`Ctrl + K`) |
| `<time>` | Plain text | Machine-readable date/time |

```html
<p><em>Never</em> push secrets to Git—always add <code>.env</code> to <code>.gitignore</code>.</p>
<p>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search before <time datetime="2026-12-31">year end</time>.</p>
```

## Quotes, Abbreviations & Technical Text

```html
<blockquote cite="https://example.com">
  <p>Programs must be written for people to read.</p>
</blockquote>

<p>The <abbr title="HyperText Markup Language">HTML</abbr> spec evolves continuously.</p>
<p>Water is H<sub>2</sub>O and 2<sup>10</sup> = 1024.</p>
```

## HTML Entities: Writing Reserved Characters Safely

Because `<` and `&` start HTML tags and entities, write their escaped entity codes when you want them shown literally as text:

- `&lt;` renders `<` and `&gt;` renders `>`
- `&amp;` renders `&`
- `&copy;` renders `©` and `&nbsp;` adds a non-breaking space (keeps `100 km` on one line)

## Watch Out: Using `<b>` and `<i>` for Emphasis

Use `<strong>` and `<em>` when emphasizing meaning. Reserve `<i>` only for idiomatic/technical terms (like species names or icons) and `<b>` for purely stylistic keywords without extra importance.

## Key Takeaways

- Choose `<strong>` (serious importance) and `<em>` (spoken stress) over purely visual `<b>` and `<i>`.
- Use purpose-built inline semantics (`<mark>`, `<code>`, `<kbd>`, `<abbr title="...">`, `<time datetime="...">`, `<sub>`, `<sup>`) to preserve machine-readable context.
- Escape reserved HTML characters (`&lt;`, `&gt;`, `&amp;`) when displaying literal tag syntax as text.

## Related Chapters

- [More Text Elements & Whitespace](/book/html/more-text-whitespace)
- [Text, Links & Images](/book/html/02-text-links-images)
- [Semantic Structure](/book/html/05-semantic-layout)

## Practice

1. Write a short tutorial note using `<strong>`, `<em>`, `<code>`, `<kbd>`, and `<time datetime="...">`.
2. Display the literal HTML snippet `<div>Hello & Welcome</div>` on a web page using entities (`&lt;`, `&gt;`, `&amp;`).
3. Mark up a famous programming quote with `<blockquote>` and cite the author cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<p>
  <strong>Warning:</strong> <em>Always</em> verify <code>git status</code> before
  pressing <kbd>Enter</kbd> on your release before <time datetime="2026-12-31">year end</time>.
</p>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<p><code>&lt;div&gt;Hello &amp; Welcome&lt;/div&gt;</code></p>
```

Replacing `<`, `>`, and `&` with `&lt;`, `&gt;`, and `&amp;` prevents the browser from interpreting `<div>` as a live DOM element.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<figure>
  <blockquote cite="https://mitp-content-server.mit.edu/">
    <p>Programs must be written for people to read, and only incidentally for machines to execute.</p>
  </blockquote>
  <figcaption>— Harold Abelson, <cite>SICP</cite></figcaption>
</figure>
```

</details>
