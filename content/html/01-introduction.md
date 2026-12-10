---
title: "01. HTML Foundations"
order: 1
readTime: "7 min"
level: "Beginner"
---

# HTML Foundations

If you delete `<!DOCTYPE html>` from the top of a web page, why can a perfectly fine layout suddenly collapse into 1990s-era quirks—and how does a browser turn plain text tags into a live interactive tree?

## The Mental Model: The Skeleton Before the Skin

HTML (HyperText Markup Language) is **not** a styling tool or a programming language—it is the structural skeleton of a page. You tell the browser *what* each piece of content is (a heading, a paragraph, a button, a navigation bar), and the browser parses it into a live tree called the **DOM** (Document Object Model).

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, Web!</h1>
    <p>Every website on earth starts with tags like these.</p>
  </body>
</html>
```

## Anatomy of the Boilerplate

- `<!DOCTYPE html>`: Switches the browser into modern **Standards Mode** instead of legacy Quirks Mode.
- `<html lang="en">`: Root wrapper; `lang="en"` helps screen readers pronounce words accurately and search engines index the language.
- `<head>`: Behind-the-scenes setup (`UTF-8` encoding so emojis/accents never garble, viewport sizing for phones, page `<title>`).
- `<body>`: Everything the user actually sees on screen.

## Elements, Void Tags & Attributes

Most elements wrap content with an opening and closing tag (`<p>...</p>`). **Void elements** like `<meta>`, `<br>`, `<hr>`, and `<img>` have no closing tag because they cannot hold child content. Attributes live inside the opening tag as `name="value"` pairs.

```html
<p id="intro" class="lead">HTML gives content meaning.</p>
<hr />
<img src="cover.png" alt="Book cover" />
```

## Watch Out: Nesting Tags Out of Order

Never overlap tags like `<p><strong>Hello</p></strong>`. Think of tags like Russian nesting dolls—always close the **most recently opened** tag first (`<p><strong>Hello</strong></p>`).

## Practice

1. Create an `index.html` file with a proper `<!DOCTYPE html>`, `lang`, `UTF-8` meta tag, and viewport meta tag.
2. Add one `<h1>` heading and two `<p>` paragraphs introducing yourself, then open the file in a browser.
3. Inspect the page using browser DevTools (`Right-click → Inspect`) and watch how the DOM tree matches your tags.
