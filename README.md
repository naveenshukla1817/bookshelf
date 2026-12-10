# CodeShelf

A dark, searchable programming library built with Next.js 14, TypeScript and Tailwind CSS.

## Run locally

1. Install Node.js (LTS).
2. Extract this ZIP and open the `codeshelf` folder in VS Code.
3. In the terminal, run:

```bash
npm install
npm run dev
```

4. Open http://localhost:3000.

## Included

- Bookshelf-style home page with language books
- Category filters and instant search (`Ctrl+K` / `Cmd+K`)
- Chapter reader with navigation and reading progress
- Markdown chapters with syntax-highlighted code blocks
- Local browser progress storage

## Add a book

Create `content/<book-slug>/meta.json` and add `.md` chapter files to that folder.
See `content/html` and `content/css` for working examples. Each chapter starts with
YAML frontmatter containing `title`, `order`, and `readTime`.

Each of the 7 included books covers a complete Beginner-to-Advanced progression (92 chapters total) with curiosity-hook openings, mental models, common traps, and practice challenges. Books are ordered in a unified learning sequence (Python, HTML5, CSS3, JavaScript, C, Java, C++), and the reader supports `ArrowLeft` / `ArrowRight` keyboard navigation between chapters.
