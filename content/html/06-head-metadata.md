---
title: "15. Head, Metadata & SEO"
order: 15
readTime: "3 min"
level: "Intermediate"
---

# Head, Metadata & SEO

Why does sharing one link on WhatsApp or X/Twitter show a crisp thumbnail card with a title and description, while another link shows only a bare blue URL?

## The Mental Model: The Page's Passport & Social Business Card

Nothing inside `<head>` paints onto the main canvas—instead, `<head>` speaks directly to **browsers**, **search engines**, and **social crawlers**. Getting it right speeds up rendering and makes every shared link look professional.

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HTML5 Guide: Head &amp; SEO | CodeShelf</title>
  <meta name="description" content="Master document metadata, Open Graph cards and non-blocking scripts." />
  <link rel="canonical" href="https://codeshelf.dev/book/html/06-head-metadata" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />

  <!-- Open Graph (LinkedIn, WhatsApp, Discord, Facebook) -->
  <meta property="og:type" content="article" />
  <meta property="og:title" content="HTML5 Metadata & SEO" />
  <meta property="og:description" content="Make every shared web page rich and crawlable." />
  <meta property="og:image" content="https://codeshelf.dev/og/html.png" />

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary_large_image" />

  <link rel="stylesheet" href="/styles.css" />
  <script src="/app.js" defer></script>
</head>
```

## Loading Scripts: Normal vs. `async` vs. `defer`

| Mode | Blocks HTML Parsing? | Runs in Document Order? | Best For |
| :--- | :---: | :---: | :--- |
| `<script src="...">` | **Yes** (slow!) | Yes | Avoid in `<head>` |
| `<script async>` | During execution only | No (whichever downloads first) | Independent analytics |
| `<script defer>` | **No** | **Yes** (after HTML parsed) | App scripts & DOM code |

## Watch Out: Duplicate Titles & `user-scalable=no`

1. Never use `user-scalable=no` or `maximum-scale=1` inside the viewport meta tag—it blocks visually impaired users from pinch-zooming!
2. Give every page a unique `<title>` (~50–60 chars) and `<meta name="description">` (~140–155 chars) so search results never look identical.

## Key Takeaways

- Elements inside `<head>` configure character encoding, mobile viewport, canonical URLs, SEO descriptions, and social preview cards (`og:*`, `twitter:*`).
- Prefer `<script defer>` in `<head>` so scripts download in parallel without blocking HTML parsing and still execute in order after the DOM is ready.
- Never disable zooming with `user-scalable=no` or `maximum-scale=1`, as it breaks accessibility for low-vision users.
- Give every page a unique `<title>` (50–60 characters) and `<meta name="description">` (140–155 characters).

## Related Chapters

- [Technical SEO & Structured Data](/book/html/technical-seo-structured-data)
- [Loading & Performance Hints](/book/html/loading-performance-hints)
- [Scripts & Templates](/book/html/scripts-templates)

## Practice

1. Build a complete `<head>` for your portfolio site including canonical URL, favicon, Open Graph tags, and Twitter Card metadata.
2. Explain in two sentences why `<script defer>` in `<head>` is better than a blocking `<script>` before `</body>`.
3. Add `<meta name="theme-color" content="#0b0b0d" />` to match mobile browser chrome to a dark site.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Asha Verma — Frontend Developer Portfolio</title>
  <meta name="description" content="Projects, case studies, and accessible UI work by Asha Verma." />
  <link rel="canonical" href="https://ashaverma.dev/" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Asha Verma — Frontend Developer" />
  <meta property="og:description" content="Explore web engineering case studies and open-source work." />
  <meta property="og:image" content="https://ashaverma.dev/og-preview.png" />
  <meta name="twitter:card" content="summary_large_image" />
</head>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Placing `<script defer>` in `<head>` lets the browser's preload scanner discover and download the JavaScript file immediately in parallel with HTML parsing, rather than waiting until the parser reaches `</body>`. Execution is still deferred until the DOM is completely parsed and runs in document order.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Place `<meta name="theme-color" content="#0b0b0d" />` inside `<head>`. Mobile browsers (such as Chrome on Android and Safari on iOS) tint the top browser toolbar/address area with `#0b0b0d` to blend seamlessly with your dark theme.

</details>
