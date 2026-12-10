import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";

const contentDir = path.join(process.cwd(), "content");
const isProd = process.env.NODE_ENV === "production";

export interface ChapterMeta {
  slug: string;
  title: string;
  order: number;
  readTime: string;
}
export interface Book {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tag: string;
  color: string;
  cover?: string;
  description: string;
  order: number;
  chapters: ChapterMeta[];
}
export interface Chapter extends ChapterMeta {
  content: string;
  level?: string;
  summary?: string;
  concepts?: string[];
}

let cachedBooks: Book[] | null = null;
const cachedBookMap = new Map<string, Book>();
const cachedChapterMap = new Map<string, Chapter>();

function readSingleBook(slug: string): Book | null {
  const safeSlug = path.basename(slug);
  if (isProd && cachedBookMap.has(safeSlug)) {
    return cachedBookMap.get(safeSlug)!;
  }
  const folder = path.join(contentDir, safeSlug);
  const metaPath = path.join(folder, "meta.json");
  if (!fs.existsSync(metaPath)) return null;

  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  const chapters = fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(folder, file), "utf8");
      const { data } = matter(raw);
      return {
        slug: file.replace(/\.md$/, ""),
        title: String(data.title || file.replace(/\.md$/, "")),
        order: Number(data.order ?? 99),
        readTime: String(data.readTime || "5 min")
      };
    })
    .sort((a, b) => a.order - b.order);

  const book = { slug: safeSlug, ...meta, order: Number(meta.order ?? 99), chapters } as Book;
  if (isProd) cachedBookMap.set(safeSlug, book);
  return book;
}

export const getAllBooks = cache((): Book[] => {
  if (isProd && cachedBooks) return cachedBooks;
  if (!fs.existsSync(contentDir)) return [];

  const books = fs
    .readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => readSingleBook(entry.name))
    .filter((book): book is Book => book !== null)
    .sort((a, b) => a.order - b.order);

  if (isProd) cachedBooks = books;
  return books;
});

export const getBook = cache((slug: string): Book | null => {
  return readSingleBook(slug);
});

export const getChapter = cache((bookSlug: string, chapterSlug: string): Chapter | null => {
  const safeBook = path.basename(bookSlug);
  const safeChapter = path.basename(chapterSlug);
  const key = `${safeBook}/${safeChapter}`;
  if (isProd && cachedChapterMap.has(key)) {
    return cachedChapterMap.get(key)!;
  }

  const filePath = path.join(contentDir, safeBook, `${safeChapter}.md`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const chapter: Chapter = {
    slug: safeChapter,
    title: String(data.title || safeChapter),
    order: Number(data.order ?? 1),
    readTime: String(data.readTime || "5 min"),
    level: data.level ? String(data.level) : undefined,
    summary: data.summary ? String(data.summary) : undefined,
    concepts: Array.isArray(data.concepts) ? data.concepts.map(String) : undefined,
    content
  };
  if (isProd) cachedChapterMap.set(key, chapter);
  return chapter;
});
