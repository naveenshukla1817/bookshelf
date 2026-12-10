---
title: "10. Head, Metadata & SEO"
order: 10
readTime: "8 min"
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

## Practice

1. Build a complete `<head>` for your portfolio site including canonical URL, favicon, Open Graph tags, and Twitter Card metadata.
2. Explain in two sentences why `<script defer>` in `<head>` is better than a blocking `<script>` before `</body>`.
3. Add `<meta name="theme-color" content="#0b0b0d" />` to match mobile browser chrome to a dark site.
