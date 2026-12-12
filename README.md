# CodeShelf

A static, zero-backend **14-book programming bookshelf** built with Next.js 16, React 19, Tailwind CSS, KaTeX, and custom SVG visual diagrams — taking learners from first principles to advanced mastery with zero logins required.

## Library Coverage (14 Books · 334 Chapters)

| Shelf | Books |
| :--- | :--- |
| **Web & Core Languages** | Git & GitHub (20), Python (24), HTML5 (29), CSS3 (27), JavaScript (26), TypeScript (22), React (22) |
| **Backend, Systems & DSA** | SQL & Databases (20), REST APIs & Backend (20), Linux & Command Line (20), C (26), Java (30), C++ (26), Data Structures & Algorithms (22) |

## Key Features

- **2-Tier Sunlit Wooden Bookcase:** Interactive spines with cover-derived accents, bottom `2px` completion progress strips, diagonal window light shafts, wall brackets, trailing pothos plant, interactive desk lamp (`ON/OFF`), and a steam-animated coffee mug showing your last opened book.
- **Structured Reader:** Chapters grouped by `Beginner`, `Intermediate`, and `Advanced` in a collapsible sidebar with accurate reading-time estimation, keyboard navigation (`←` / `→`), and `localStorage` progress tracking.
- **Visual SVG Diagrams & KaTeX Math:** Built-in `MarkdownDiagram` renderer (`flow`, `memory`, `tree`, `graph`, `layers`) plus `remark-math` + `rehype-katex` for Big-O and mathematical notation.
- **Interactive Practice & Cross-Links:** Every chapter includes key takeaways, clickable cross-book links, and 3 practice questions with expandable solution accordions.
- **Accessible Search & Local Backup:** `Ctrl+K` / `Cmd+K` search modal with dialog semantics, focus trap, and arrow-key navigation, plus 1-click JSON export/import for reading progress.
- **SEO & Static Speed:** Dynamic `generateMetadata`, generated Open Graph images, `sitemap.xml`, `robots.txt`, and `next/image` optimization across all static pages.

## Tech Stack

- **Framework:** Next.js 16 (App Router + Turbopack + SSG)
- **Language:** TypeScript + React 19
- **Styling:** Tailwind CSS
- **Content Pipeline:** `gray-matter`, `react-markdown`, `remark-gfm`, `remark-math`, `rehype-raw`, `rehype-katex`, `highlight.js`

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. To run typechecks and a full static production build:

```bash
npm run lint
npm run build
```
