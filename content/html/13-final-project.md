---
title: "29. Final Project: Portfolio Page"
order: 29
readTime: "8 min"
level: "Advanced"
---

# Final Project: Portfolio Page

Can you unify all 28 chapters—semantic landmarks, responsive media, `<video>` with captions, live `<canvas>` graphics, native `<dialog>` modals, accessible forms, and JSON-LD SEO—into one production-grade HTML5 portfolio?

## The Mental Model: Architecture Before Aesthetics

Great front-end engineers prove a page's structure works **before** adding a single line of CSS. When your bare HTML document passes keyboard navigation, screen-reader landmark jumps, W3C validation, and Lighthouse SEO checks on its own, styling it later becomes effortless.

## Project Specification & Requirements

Build a single-page developer portfolio (`index.html`) that satisfies all six technical pillars:
1. **SEO & Head**: `<!DOCTYPE html>`, `lang="en"`, UTF-8, viewport, Open Graph tags, `preload` hint, and JSON-LD `Person` schema.
2. **Landmarks & Skip Link**: Skip link to `#main`, `<header>` + `<nav>`, `<main>` with labeled `<section>` blocks, and `<footer>` with `<address>`.
3. **Media & Graphics**: Responsive `<picture>`/`srcset` project card, a `<video>` demo reel with `<track kind="captions">`, and an interactive `<canvas>` skills/activity chart.
4. **Modern Native UI**: Exclusive `<details name="faq">` accordion and a modal `<dialog>` opened via `showModal()` with `<form method="dialog">`.
5. **Accessible Contact Form**: Properly grouped `<label>`s, `autocomplete`, native validation, `aria-describedby` hints, and `method="post"`.

## Step-by-Step Build Plan

1. **Scaffold `<head>`**: Add metadata, social Open Graph tags, and JSON-LD structured data.
2. **Lay Out Landmarks**: Wire `<a href="#main" class="skip-link">`, `<header>`, `<main>`, and `<footer>`.
3. **Add Media & Canvas**: Insert the `<video>` showcase (with `poster` and `.vtt` captions) and a `<canvas>` progress visual.
4. **Wire Interactive Native Controls**: Add `<details name="faq">`, a project preview `<dialog>`, and the contact `<form>`.
5. **Audit & Validate**: Run W3C Nu Checker, keyboard-only `Tab`/`Escape` testing, and Lighthouse.

## Complete Production HTML5 Portfolio

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Asha Rao — Systems & Web Developer</title>
    <meta name="description" content="Accessible web apps, systems tools, and interactive media." />
    <meta property="og:title" content="Asha Rao — Developer Portfolio" />
    <meta property="og:type" content="website" />
    <link rel="preload" href="hero-800.webp" as="image" />
    <link rel="stylesheet" href="styles.css" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Asha Rao",
        "jobTitle": "Software Engineer",
        "url": "https://asharao.dev"
      }
    </script>
  </head>
  <body>
    <a href="#main" class="skip-link">Skip to main content</a>

    <header>
      <a href="/"><strong>Asha Rao</strong></a>
      <nav aria-label="Primary">
        <a href="#work">Projects</a>
        <a href="#demo">Demo</a>
        <a href="#faq">FAQ</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main id="main">
      <section aria-labelledby="hero-title">
        <h1 id="hero-title">Building fast, accessible web software.</h1>
        <p>Focused on semantic HTML, resilient APIs, and smooth browser graphics.</p>
      </section>

      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">Selected Projects</h2>
        <article>
          <h3>CodeShelf Reader</h3>
          <picture>
            <source srcset="codeshelf-800.webp 800w, codeshelf-400.webp 400w" type="image/webp" />
            <img src="codeshelf-800.jpg" alt="CodeShelf dark mode reader UI"
                 width="800" height="450" fetchpriority="high" />
          </picture>
          <p>Multi-language interactive programming book platform.</p>
          <button type="button" id="open-case-study">Read Architecture Notes</button>
        </article>
      </section>

      <section id="demo" aria-labelledby="demo-title">
        <h2 id="demo-title">Live Demo & Skill Metrics</h2>
        <video controls width="640" height="360" poster="demo-poster.jpg" preload="metadata">
          <source src="demo-reel.mp4" type="video/mp4" />
          <track src="demo-captions.vtt" kind="captions" srclang="en" label="English" default />
        </video>

        <figure>
          <canvas id="skills-chart" width="360" height="140">
            Bar chart: HTML5 95%, Accessibility 90%, Canvas/SVG 85%.
          </canvas>
          <figcaption>Core Engineering Focus (Rendered via 2D Canvas)</figcaption>
        </figure>
      </section>

      <section id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently Asked Questions</h2>
        <details name="faq" open>
          <summary>Are you open to full-time or contract roles?</summary>
          <p>Yes—send project details through the contact form below.</p>
        </details>
        <details name="faq">
          <summary>Do you build accessible WCAG AA interfaces?</summary>
          <p>Every project is audited with keyboard testing, NVDA, and axe DevTools.</p>
        </details>
      </section>

      <section id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact</h2>
        <form action="/contact" method="post">
          <label for="c-name">Full Name</label>
          <input id="c-name" name="name" type="text" autocomplete="name" required />

          <label for="c-email">Email</label>
          <input id="c-email" name="email" type="email" autocomplete="email"
                 aria-describedby="email-note" required />
          <small id="email-note">Replies sent within 24 hours.</small>

          <label for="c-msg">Message</label>
          <textarea id="c-msg" name="message" rows="4" minlength="10" required></textarea>

          <button type="submit">Send Message</button>
        </form>
      </section>
    </main>

    <dialog id="case-study-dialog" aria-labelledby="dlg-heading">
      <h2 id="dlg-heading">CodeShelf Architecture</h2>
      <p>Built with static semantic HTML, Service Worker caching, and zero client bloat.</p>
      <form method="dialog">
        <button value="close">Close</button>
      </form>
    </dialog>

    <footer>
      <address>Reach out: <a href="mailto:asha@asharao.dev">asha@asharao.dev</a></address>
      <p><small>&copy; <time datetime="2026">2026</time> Asha Rao</small></p>
    </footer>

    <script>
      // Modal dialog control
      const dlg = document.getElementById("case-study-dialog");
      document.getElementById("open-case-study").addEventListener("click", () => dlg.showModal());

      // Draw 2D Canvas bar chart
      const ctx = document.getElementById("skills-chart").getContext("2d");
      const bars = [
        { label: "HTML5", val: 95, color: "#3b82f6" },
        { label: "A11y", val: 90, color: "#10b981" },
        { label: "Canvas", val: 85, color: "#f59e0b" }
      ];
      bars.forEach((b, i) => {
        ctx.fillStyle = b.color;
        ctx.fillRect(30 + i * 110, 115 - b.val, 56, b.val);
        ctx.fillStyle = "#0f172a";
        ctx.font = "12px sans-serif";
        ctx.fillText(b.label, 38 + i * 110, 134);
      });
    </script>
  </body>
</html>
```

## Grading Rubric

| Category | Passing Criteria (100 Points Total) | Weight |
| :--- | :--- | :--- |
| **Valid Semantics & SEO** | Passes W3C Nu Checker with 0 errors; includes JSON-LD + Open Graph | 25 pts |
| **Media & Canvas** | `<picture>`/`srcset` with `width`/`height`, `<video>` with `<track>`, working `<canvas>` | 25 pts |
| **Modern Interactive HTML** | Working `<dialog>` via `showModal()` and exclusive `<details name="faq">` | 25 pts |
| **Accessibility & Keyboard** | Skip link, full `Tab`/`Escape` flow, `<label>`/`aria-describedby`, Lighthouse A11y ≥ 95 | 25 pts |

## Watch Out: Broken Relative Assets & Unchecked Accessibility

Testing in plain HTML without CSS reveals broken `src` filenames, missing `alt` attributes, and missing `<label>` links immediately. Fix every W3C validator error and keyboard trap here before styling in the **CSS3** book!

## Key Takeaways

- Prove document semantics, landmark structure, and keyboard navigation **before** writing CSS so aesthetics sit on a rock-solid skeleton.
- A production HTML5 page integrates `<head>` SEO + JSON-LD, semantic landmarks, responsive `<picture>`, captioned `<video>`, `<canvas>` visuals, native `<dialog>`/`<details>`, and accessible `<form>` controls.
- Validating with W3C Nu Checker and Lighthouse catches broken asset paths, missing labels, and focus traps early.

## Related Chapters

- [Deploy & Publish](/book/html/deploy-and-publish)
- [Accessibility Part 2: WCAG & Testing](/book/html/accessibility-part-2)
- [CSS Foundations](/book/css/01-foundations)

## Practice

1. Save this code as `index.html`, create placeholder assets (`demo-captions.vtt`, `demo-poster.jpg`, `codeshelf-800.webp`), and run it on Live Server.
2. Add two more project `<article>` cards with their own `<dialog>` case-study modals and customize the `<canvas>` chart with your own skills.
3. Run the **W3C Nu Validator** and **Lighthouse** in Chrome DevTools, score yourself against the rubric above, and deploy the finished page live!

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Place `index.html` and the placeholder assets in the same folder, launch **Live Server** (`http://127.0.0.1:5500/`), and verify in DevTools **Network** that all assets return `200 OK` (and `demo-captions.vtt` serves valid `WEBVTT` text).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Duplicate the project `<article>` block for each new project, give each `<dialog>` a unique `id` (e.g., `project-2-dialog`), and wire each button via a `data-dialog` attribute:

```js
document.querySelectorAll("[data-dialog]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.dialog).showModal();
  });
});
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Submit your rendered HTML at `validator.w3.org/nu/` until it shows **Document checking completed. No errors or warnings to show.** Then run Chrome DevTools **Lighthouse** in Incognito and verify Accessibility and SEO scores reach `95–100` before pushing to GitHub Pages, Netlify, or Vercel.

</details>
