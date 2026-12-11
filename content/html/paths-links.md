---
title: "06. Links & File Paths"
order: 6
readTime: "7 min"
level: "Beginner"
---

# Links & File Paths

Why do images and links that worked perfectly on your laptop suddenly show broken `404` icons the moment you upload your folder to a web server?

## The Mental Model: Directions From Where You Stand vs. From City Hall

Every URL path is either **relative** (directions starting from the current file's folder) or **root-relative / absolute** (directions starting from the website root `/` or full domain `https://...`).

```text
project/
├── index.html
├── books/
│   └── python.html
└── assets/
    └── logo.png
```

```html
<!-- Inside index.html -->
<img src="assets/logo.png" alt="Logo" />
<a href="books/python.html">Open Python</a>

<!-- Inside books/python.html (must step UP one folder with ../) -->
<img src="../assets/logo.png" alt="Logo" />
<a href="../index.html">Back Home</a>

<!-- Root-relative (works from ANY nested folder when served on a web server) -->
<img src="/assets/logo.png" alt="Logo" />
```

## Special Link Protocols (`mailto:`, `tel:`, `download`)

```html
<a href="mailto:hello@codeshelf.dev?subject=Feedback">Email Us</a>
<a href="tel:+919876543210">Call Support</a>
<a href="/files/cheatsheet.pdf" download="html-cheatsheet.pdf">Download PDF</a>
```

## Watch Out: Windows Backslashes & Case Sensitivity

1. **Never use `\`** (`images\pic.png`) in HTML—always use forward slashes `/`.
2. Windows ignores filename case (`Logo.PNG` matches `logo.png`), whereas **Linux web servers are strictly case-sensitive**! Keep all filenames lowercase with hyphens (`my-logo.png`).

## Practice

1. Sketch a folder tree with `index.html`, `pages/about.html`, and `images/avatar.png`, then write the exact relative `src` and `href` paths inside `about.html`.
2. Add a `mailto:` link with a pre-filled subject line and a `download` link for a local file.
3. Explain in one sentence why `/assets/logo.png` behaves differently when double-clicking a local `.html` file (`file://`) vs running a local dev server (`http://localhost`).
