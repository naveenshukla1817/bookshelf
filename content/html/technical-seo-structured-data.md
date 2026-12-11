---
title: "16. Technical SEO & Structured Data"
order: 16
readTime: "9 min"
level: "Intermediate"
---

# Technical SEO & Structured Data

Why do some recipes, courses, and articles appear in Google with star ratings, prices, and author badges—while identical pages with regular `<meta>` tags show only plain blue links?

## The Mental Model: Giving Crawlers a Machine-Readable Graph

Standard HTML tags tell search engines that text is a heading or paragraph, but **Structured Data (JSON-LD)** tells them *what entity* the page represents—a `Person`, `Course`, `Product`, or `Article`. Combined with crawl directives (`robots.txt`, XML sitemaps, and `hreflang`), technical SEO ensures search engines discover, understand, and rank the exact right URL.

## JSON-LD (`<script type="application/ld+json">`)

Place a JSON-LD block inside `<head>` (or `<body>`) using vocabulary from **schema.org**. Unlike inline microdata attributes scattered across tags, JSON-LD keeps structured data clean in one place:

```html
<head>
  <meta charset="UTF-8" />
  <title>HTML5 Mastery — CodeShelf</title>
  <base href="https://codeshelf.dev/" />
  <link rel="canonical" href="https://codeshelf.dev/books/html" />
  <link rel="alternate" hreflang="en" href="https://codeshelf.dev/books/html" />
  <link rel="alternate" hreflang="es" href="https://codeshelf.dev/es/books/html" />

  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "HTML5 Foundations to Production",
      "description": "Hands-on guide to semantic HTML, accessibility, and browser APIs.",
      "provider": {
        "@type": "Organization",
        "name": "CodeShelf"
      }
    }
  </script>
</head>
```

## Crawl Control: `robots.txt` & XML Sitemaps

- **`robots.txt`** (at site root `/robots.txt`) tells crawlers which paths to skip (like `/admin/`) and points to your sitemap.
- **`sitemap.xml`** lists canonical URLs and last-modified timestamps so crawlers find deep pages quickly.

```text
# /robots.txt
User-agent: *
Disallow: /admin/
Sitemap: https://codeshelf.dev/sitemap.xml
```

```xml
<!-- /sitemap.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://codeshelf.dev/books/html</loc>
    <lastmod>2026-04-01</lastmod>
  </url>
</urlset>
```

## `hreflang`, `<base>`, and Pre-Warming Connections

- **`hreflang`**: Maps translated versions (`en`, `es`, `x-default`) so Google serves the user's language instead of treating translations as duplicate content.
- **`<base href="...">`**: Sets the base URL for all relative links on the page (use sparingly—it affects `#anchor` links too!).
- **`preconnect` / `preload`**: Hint to the browser to open critical third-party TLS handshakes (`<link rel="preconnect" href="https://fonts.googleapis.com">`) or fetch hero fonts early.

## Watch Out: Blocking CSS/JS in `robots.txt` or Misusing `<base>`

Never write `Disallow: /assets/` in `robots.txt`—modern search engines render pages like a real browser and need CSS/JS access to verify mobile layout. Also watch out for `<base>`: once set, `<a href="#faq">` resolves relative to `<base>`, not the current page URL, unless you include the full path.

## Practice

1. Write a valid JSON-LD `Person` or `Article` schema block inside `<head>` and test it with Google's Rich Results Test syntax rules.
2. Draft a `robots.txt` file that blocks `/private/` and links to a `sitemap.xml` containing 3 URLs.
3. Add `hreflang="en"` and `hreflang="x-default"` `<link rel="alternate">` tags to a sample multi-region page.
