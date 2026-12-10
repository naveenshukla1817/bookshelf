---
title: "18. Final Project: Portfolio Page"
order: 18
readTime: "12 min"
level: "Advanced"
---

# Final Project: Portfolio Page

Can you combine everything from Chapters 1–17—semantic landmarks, responsive images, accessible forms, `<details>`, and SEO metadata—into one clean, production-grade HTML page?

## The Mental Model: Structure First, Style Second

Before touching a single line of CSS, a great front-end engineer makes sure the bare HTML document reads like a crisp, logical outline, passes keyboard navigation, and handles validation cleanly.

## Complete Semantic Portfolio Blueprint

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Asha Rao — Developer Portfolio</title>
    <meta name="description" content="Projects in Python, Web Development, and Systems Programming." />
    <meta property="og:title" content="Asha Rao — Developer Portfolio" />
    <link rel="stylesheet" href="styles.css" />
    <script src="app.js" defer></script>
  </head>
  <body>
    <a href="#main" class="skip-link">Skip to content</a>

    <header>
      <a href="/"><strong>Asha Rao</strong></a>
      <nav aria-label="Primary">
        <a href="#work">Projects</a>
        <a href="#faq">FAQ</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main id="main">
      <section aria-labelledby="hero-title">
        <h1 id="hero-title">Building fast, accessible software.</h1>
        <p>Focused on clean systems, readable code, and modern web standards.</p>
      </section>

      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">Selected Projects</h2>
        <article>
          <h3>CodeShelf Library</h3>
          <img src="codeshelf-800.jpg" srcset="codeshelf-400.jpg 400w, codeshelf-800.jpg 800w" sizes="(max-width: 700px) 100vw, 420px" alt="CodeShelf dark reader interface" width="800" height="450" loading="lazy" />
          <p>Interactive multi-language programming book reader.</p>
        </article>
      </section>

      <section id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Quick FAQ</h2>
        <details>
          <summary>Are you available for freelance or full-time roles?</summary>
          <p>Yes—reach out using the contact form below.</p>
        </details>
      </section>

      <section id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact</h2>
        <form action="/contact" method="post">
          <label for="c-name">Name</label>
          <input id="c-name" name="name" type="text" autocomplete="name" required />

          <label for="c-email">Email</label>
          <input id="c-email" name="email" type="email" autocomplete="email" required />

          <label for="c-msg">Message</label>
          <textarea id="c-msg" name="message" rows="4" minlength="10" required></textarea>

          <button type="submit">Send Message</button>
        </form>
      </section>
    </main>

    <footer>
      <p>&copy; <time datetime="2026">2026</time> Asha Rao</p>
    </footer>
  </body>
</html>
```

## Watch Out: Testing With Styles Turned Off

Open your finished `index.html` **before** linking CSS—if the hierarchy, images, links, and form make complete sense in plain browser defaults, your HTML foundation is rock-solid!

## Practice

1. Save this blueprint as `index.html`, add 2 more `<article>` project cards, and test keyboard navigation from top to bottom.
2. Validate your markup using the W3C Nu HTML Checker and fix any warnings.
3. Carry this exact HTML file directly into the **CSS3** book's Final Project to style it responsively!
