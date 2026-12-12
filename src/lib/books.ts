import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";

const contentDir = path.join(process.cwd(), "content");
const isProd = process.env.NODE_ENV === "production";

export type ChapterLevel = "Beginner" | "Intermediate" | "Advanced";

export interface ChapterMeta {
  slug: string;
  title: string;
  cleanTitle: string;
  number: number;
  order: number;
  readTime: string;
  level: ChapterLevel;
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
  summary?: string;
  concepts?: string[];
}

export function stripChapterNumber(rawTitle: string): string {
  return rawTitle
    .replace(/^\s*(?:ch(?:apter)?\s*)?\d+(?:\.\d+)?[.):\-]+\s*/i, "")
    .trim();
}

export function normalizeLevel(explicit: unknown, index: number, total: number): ChapterLevel {
  const value = typeof explicit === "string" ? explicit.trim().toLowerCase() : "";
  if (value === "beginner") return "Beginner";
  if (value === "intermediate") return "Intermediate";
  if (value === "advanced") return "Advanced";
  const ratio = total <= 1 ? 0 : index / (total - 1);
  return ratio < 0.4 ? "Beginner" : ratio < 0.75 ? "Intermediate" : "Advanced";
}

export function computeReadTime(markdownContent: string): string {
  let diagramCount = 0;
  let codeLines = 0;

  const withoutFences = markdownContent.replace(/```([A-Za-z0-9_+.-]*)\r?\n([\s\S]*?)```/g, (_, lang: string, body: string) => {
    if (String(lang).toLowerCase() === "diagram") {
      diagramCount += 1;
    } else {
      const lines = body.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      codeLines += lines;
    }
    return " ";
  });

  const plainProse = withoutFences
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`|_-]+/g, " ");

  const words = plainProse.trim().split(/\s+/).filter(Boolean).length;
  const minutes = words / 190 + codeLines / 28 + diagramCount * 0.6;
  return `${Math.max(3, Math.round(minutes))} min`;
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
  const rawChapters = fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(folder, file), "utf8");
      const { data, content } = matter(raw);
      const chSlug = file.replace(/\.md$/, "");
      const cleanTitle = stripChapterNumber(String(data.title || chSlug)) || chSlug;
      return {
        slug: chSlug,
        cleanTitle,
        order: Number(data.order ?? 99),
        explicitReadTime: data.readTime ? String(data.readTime) : "",
        explicitLevel: data.level,
        content,
      };
    })
    .sort((a, b) => a.order - b.order);

  const total = rawChapters.length;
  const chapters: ChapterMeta[] = rawChapters.map((ch, idx) => {
    const number = idx + 1;
    const prefix = String(number).padStart(2, "0");
    return {
      slug: ch.slug,
      title: `${prefix}. ${ch.cleanTitle}`,
      cleanTitle: ch.cleanTitle,
      number,
      order: ch.order,
      readTime: computeReadTime(ch.content) || ch.explicitReadTime || "5 min",
      level: normalizeLevel(ch.explicitLevel, idx, total),
    };
  });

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

  const book = readSingleBook(safeBook);
  const metaEntry = book?.chapters.find((c) => c.slug === safeChapter);
  const filePath = path.join(contentDir, safeBook, `${safeChapter}.md`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const cleanTitle = metaEntry?.cleanTitle ?? (stripChapterNumber(String(data.title || safeChapter)) || safeChapter);
  const number = metaEntry?.number ?? Number(data.order ?? 1);
  const total = book?.chapters.length ?? 1;
  const chapter: Chapter = {
    slug: safeChapter,
    title: metaEntry?.title ?? `${String(number).padStart(2, "0")}. ${cleanTitle}`,
    cleanTitle,
    number,
    order: Number(data.order ?? number),
    readTime: computeReadTime(content),
    level: metaEntry?.level ?? normalizeLevel(data.level, number - 1, total),
    summary: data.summary ? String(data.summary) : undefined,
    concepts: Array.isArray(data.concepts) ? data.concepts.map(String) : undefined,
    content,
  };
  if (isProd) cachedChapterMap.set(key, chapter);
  return chapter;
});
