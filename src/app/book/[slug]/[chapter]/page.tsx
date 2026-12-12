import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import c from "highlight.js/lib/languages/c";
import cmake from "highlight.js/lib/languages/cmake";
import cpp from "highlight.js/lib/languages/cpp";
import css from "highlight.js/lib/languages/css";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import http from "highlight.js/lib/languages/http";
import ini from "highlight.js/lib/languages/ini";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import makefile from "highlight.js/lib/languages/makefile";
import nginx from "highlight.js/lib/languages/nginx";
import plaintext from "highlight.js/lib/languages/plaintext";
import properties from "highlight.js/lib/languages/properties";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getAllBooks, getBook, getChapter } from "@/lib/books";
import { ProgressButton } from "@/components/ProgressButton";
import { ReaderSidebar, ReaderTopBar } from "@/components/ReaderChrome";
import { CodeBlock } from "@/components/CodeBlock";
import { ChapterKeyboardNav } from "@/components/ChapterKeyboardNav";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("c", c);
hljs.registerLanguage("cmake", cmake);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("css", css);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("http", http);
hljs.registerLanguage("ini", ini);
hljs.registerLanguage("java", java);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("makefile", makefile);
hljs.registerLanguage("nginx", nginx);
hljs.registerLanguage("plaintext", plaintext);
hljs.registerLanguage("properties", properties);
hljs.registerLanguage("python", python);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);

export function generateStaticParams() {
  return getAllBooks().flatMap((book) => book.chapters.map((chapter) => ({ slug: book.slug, chapter: chapter.slug })));
}

const EXT: Record<string, string> = { js: "js", jsx: "jsx", javascript: "js", ts: "ts", tsx: "tsx", typescript: "ts", html: "html", xml: "xml", css: "css", python: "py", py: "py", c: "c", cpp: "cpp", "c++": "cpp", java: "java", bash: "sh", sh: "sh", json: "json", makefile: "mk", cmake: "cmake", ini: "ini", toml: "toml", properties: "properties", http: "http", text: "txt", sql: "sql", yaml: "yml", yml: "yml", dockerfile: "Dockerfile", docker: "Dockerfile", nginx: "conf", gitignore: "gitignore" };
const ALIAS: Record<string, string> = { js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript", py: "python", "c++": "cpp", sh: "bash", html: "xml", toml: "ini", text: "plaintext", yml: "yaml", docker: "dockerfile", gitignore: "plaintext" };

function highlight(code: string, lang: string) {
  const l = ALIAS[lang] || lang;
  try {
    if (l && hljs.getLanguage(l)) return hljs.highlight(code, { language: l, ignoreIllegals: true }).value;
  } catch {}
  return code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function levelFor(explicit: string | undefined, index: number, total: number) {
  if (explicit) return explicit;
  const r = total <= 1 ? 0 : index / (total - 1);
  return r < 0.4 ? "Beginner" : r < 0.75 ? "Intermediate" : "Advanced";
}
const LEVEL_STYLE: Record<string, string> = {
  Beginner: "bg-emerald-950/60 text-emerald-400 border-emerald-900",
  Intermediate: "bg-amber-950/60 text-amber-400 border-amber-900",
  Advanced: "bg-rose-950/60 text-rose-400 border-rose-900"
};

/** Drop the leading "# Title" (the page header already shows it) and use the first paragraph as the subtitle. */
function splitContent(content: string, explicitSummary?: string) {
  let body = content.replace(/^\s*#\s+.*\n+/, "");
  let summary = explicitSummary;
  if (!summary) {
    const m = body.match(/^([^\n#`>\-*|][^\n]*)\n+/);
    if (m) { summary = m[1].replace(/[`*_]/g, ""); body = body.slice(m[0].length); }
  }
  return { body, summary };
}
function conceptsFrom(body: string, explicit?: string[]) {
  if (explicit?.length) return explicit;
  return Array.from(body.matchAll(/^##\s+(.+)$/gm)).map((m) => m[1].trim()).filter((h) => !/^(practice|exercises?|summary|quiz)/i.test(h)).slice(0, 5);
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string; chapter: string }> }) {
  const { slug, chapter: chapterSlug } = await params;
  const book = getBook(slug);
  const chapter = getChapter(slug, chapterSlug);
  if (!book || !chapter) notFound();
  const index = book.chapters.findIndex((item) => item.slug === chapter.slug);
  const previous = book.chapters[index - 1];
  const next = book.chapters[index + 1];
  const prevHref = previous ? `/book/${book.slug}/${previous.slug}` : undefined;
  const nextHref = next ? `/book/${book.slug}/${next.slug}` : undefined;
  const title = chapter.title.replace(/^\s*\d+[.)]?\s*/, "");
  const level = levelFor(chapter.level, index, book.chapters.length);
  const { body, summary } = splitContent(chapter.content, chapter.summary);
  const concepts = conceptsFrom(body, chapter.concepts);
  const baseName = chapter.slug.replace(/^\d+-/, "");
  const sidebarChapters = book.chapters.map((c) => ({ slug: c.slug, title: c.title.replace(/^\s*\d+[.)]?\s*/, "") }));

  return (
    <main className="min-h-screen bg-[#0d0d0f]">
      <ChapterKeyboardNav prevHref={prevHref} nextHref={nextHref} />
      <ReaderTopBar bookSlug={book.slug} tag={book.tag} title={book.title} chapters={sidebarChapters} />
      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <ReaderSidebar bookSlug={book.slug} tag={book.tag} title={book.title} category={book.category} color={book.color} chapters={sidebarChapters} current={chapter.slug} />
        <article className="mx-auto w-full max-w-[880px] px-6 py-12 lg:px-10">
          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-sm text-zinc-400">
            <span>Chapter {index + 1} of {book.chapters.length}</span>
            <span className="text-zinc-700">•</span>
            <span className={`rounded-full border px-3 py-0.5 font-sans text-sm font-semibold ${LEVEL_STYLE[level] || LEVEL_STYLE.Beginner}`}>{level}</span>
            <span className="text-zinc-700">•</span>
            <span className="flex items-center gap-1.5 font-sans"><Clock size={15} />{chapter.readTime.replace(/\s*read$/, "")} read</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">{index + 1}. {title}</h1>
          {summary && <p className="mt-4 rounded-r-xl border-l-2 border-blue-500 bg-blue-950/20 px-4 py-3 text-xl leading-8 text-zinc-200">{summary}</p>}
          <div className="mt-8 border-t border-zinc-800 pt-8">
            {concepts.length > 0 && (
              <section className="mb-10">
                <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-zinc-300">Key concepts covered</h2>
                <ul className="space-y-3">
                  {concepts.map((c) => <li key={c} className="flex items-start gap-3 text-lg text-zinc-200"><span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />{c}</li>)}
                </ul>
              </section>
            )}
            <div className="prose-code max-w-none space-y-4">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  pre: ({ children }) => {
                    const el = React.Children.toArray(children)[0] as React.ReactElement<{ className?: string; children?: React.ReactNode }>;
                    const lang = /language-([\w+#-]+)/.exec(el?.props?.className || "")?.[1]?.toLowerCase() || "";
                    const raw = String(el?.props?.children ?? "").replace(/\n$/, "");
                    return <CodeBlock html={highlight(raw, lang)} raw={raw} filename={`${baseName}.${EXT[lang] || lang || "txt"}`} />;
                  }
                }}
              >{body}</ReactMarkdown>
            </div>
          </div>
          <div className="mt-10 flex justify-end"><ProgressButton bookSlug={book.slug} chapterSlug={chapter.slug} /></div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
            {prevHref ? (
              <Link href={prevHref} prefetch={true} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
                <ArrowLeft size={16} /> Previous <kbd className="hidden rounded border border-zinc-700 px-1.5 py-0.5 font-mono text-xs text-zinc-400 sm:inline">←</kbd>
              </Link>
            ) : <span />}
            <span className="hidden text-xs text-zinc-500 md:inline">Use ← / → keys to navigate chapters</span>
            {nextHref ? (
              <Link href={nextHref} prefetch={true} className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-400">
                Next chapter <ArrowRight size={16} /> <kbd className="hidden rounded border border-blue-300/40 bg-blue-600/50 px-1.5 py-0.5 font-mono text-xs text-white sm:inline">→</kbd>
              </Link>
            ) : (
              <Link href="/" className="text-sm text-blue-400 hover:text-blue-300">Finish book →</Link>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
