"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { Book } from "@/lib/books";
import { BookLink } from "./BookLink";
import { preloadCover } from "./BookSpine";

type BookVisual = {
  code: string;
  tagline: string;
  spineGradient: string;
  accentHex: string;
  motif: "burst" | "cross" | "blocks" | "wave" | "grid" | "ring";
};

const BOOK_VISUALS: Record<string, BookVisual> = {
  python: {
    code: "PY",
    tagline: "Fundamentals to Advanced",
    spineGradient: "from-[#f05626] via-[#d94318] to-[#9a2a0b]",
    accentHex: "#ff5a2c",
    motif: "cross",
  },
  html: {
    code: "HTML",
    tagline: "Structure the Web",
    spineGradient: "from-[#1e7f70] via-[#166458] to-[#0e423a]",
    accentHex: "#2dd4bf",
    motif: "wave",
  },
  css: {
    code: "CSS",
    tagline: "Styling the Web",
    spineGradient: "from-[#2563eb] via-[#1d4ed8] to-[#173680]",
    accentHex: "#60a5fa",
    motif: "blocks",
  },
  javascript: {
    code: "JS",
    tagline: "Make It Interactive",
    spineGradient: "from-[#bdbd1a] via-[#9a9b11] to-[#686909]",
    accentHex: "#e4e426",
    motif: "burst",
  },
  c: {
    code: "C PROGRAMMING",
    tagline: "Build. Compile. Run.",
    spineGradient: "from-[#8878a0] via-[#6b5d82] to-[#473d59]",
    accentHex: "#a799bd",
    motif: "cross",
  },
  java: {
    code: "JAVA",
    tagline: "Write Once, Run Anywhere.",
    spineGradient: "from-[#c91e32] via-[#a31425] to-[#6e0b16]",
    accentHex: "#fb7185",
    motif: "ring",
  },
  cpp: {
    code: "C++",
    tagline: "Zero-Cost Power.",
    spineGradient: "from-[#0284c7] via-[#0369a1] to-[#0c4a6e]",
    accentHex: "#38bdf8",
    motif: "grid",
  },
};

function getVisual(book: Book): BookVisual {
  return (
    BOOK_VISUALS[book.slug] ?? {
      code: book.tag,
      tagline: book.category,
      spineGradient: `from-zinc-700 to-zinc-900`,
      accentHex: "#60a5fa",
      motif: "cross",
    }
  );
}

function SpineMotif({ motif }: { motif: BookVisual["motif"] }) {
  switch (motif) {
    case "burst":
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-black/45" fill="currentColor" aria-hidden="true">
          <path d="M12 1l2.1 6.8L20.5 4l-3.8 6.4L23 12l-6.3 1.6 3.8 6.4-6.4-3.8L12 23l-2.1-6.8L3.5 20l3.8-6.4L1 12l6.3-1.6L3.5 4l6.4 3.8z" />
        </svg>
      );
    case "cross":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/35" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" fill="none" aria-hidden="true">
          <line x1="12" y1="3" x2="12" y2="21" />
          <line x1="3" y1="12" x2="21" y2="12" />
        </svg>
      );
    case "blocks":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/25" fill="currentColor" aria-hidden="true">
          <rect x="3" y="4" width="8" height="7" rx="1" />
          <rect x="13" y="13" width="8" height="7" rx="1" />
        </svg>
      );
    case "wave":
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-black/30" fill="currentColor" aria-hidden="true">
          <circle cx="14" cy="14" r="8" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-black/30" fill="currentColor" aria-hidden="true">
          <path d="M12 4a8 8 0 1 0 8 8h-8V4z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" />
          <rect x="13" y="13" width="7" height="7" />
        </svg>
      );
  }
}

export function BookShowcase({
  books,
  allBooksCount,
  selectedBook,
  onSelectBook,
  progress,
  categories,
  activeCategory,
  onSelectCategory,
  getResume,
}: {
  books: Book[];
  allBooksCount: number;
  selectedBook: Book;
  onSelectBook: (slug: string) => void;
  progress: Record<string, string[]>;
  categories: string[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  getResume: (book: Book, doneSlugs: string[]) => { slug: string; index: number; isResume: boolean };
}) {
  const router = useRouter();
  const activeVisual = getVisual(selectedBook);
  const activeDone = progress[selectedBook.slug] || [];
  const activeResume = getResume(selectedBook, activeDone);
  const activeHref = `/book/${selectedBook.slug}/${activeResume.slug}`;
  const activeNumber = String(books.findIndex((b) => b.slug === selectedBook.slug) + 1).padStart(2, "0");
  const stackedBooks = books.filter((b) => b.slug !== selectedBook.slug);
  const inProgressCount = Object.values(progress).filter((arr) => Array.isArray(arr) && arr.length > 0).length;

  useEffect(() => {
    router.prefetch(activeHref);
    preloadCover(selectedBook.cover);
  }, [activeHref, selectedBook.cover, router]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-[#0d0d10] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
      {/* Subtle orbital ring & star accent in background like STACK showcase */}
      <svg
        viewBox="0 0 600 400"
        className="pointer-events-none absolute right-0 top-0 h-80 w-[28rem] opacity-25"
        aria-hidden="true"
      >
        <circle cx="430" cy="210" r="175" fill="none" stroke="#52525b" strokeWidth="1" />
        <path d="M510 92l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z" fill="#d4d4d8" />
      </svg>

      {/* Main Showcase Area */}
      <div className="relative grid items-end gap-10 px-6 pb-8 pt-10 md:px-10 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-6 lg:pt-12">
        {/* Left Editorial Column */}
        <div className="relative z-10 flex flex-col justify-center self-center pb-2">
          <div className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            <span className="h-px w-6 bg-zinc-600" />
            <span>{String(books.length).padStart(2, "0")} Volumes</span>
          </div>
          <h2 className="text-4xl font-black leading-[1.02] tracking-tight text-zinc-100 sm:text-5xl">
            Your next
            <br />
            <span className="text-[#ef4423]">deep dive.</span>
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-400">
            {selectedBook.description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 font-medium text-zinc-300">
              {selectedBook.chapters.length} chapters
            </span>
            <span className="rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 font-medium text-zinc-300">
              {activeDone.length}/{selectedBook.chapters.length} done
            </span>
          </div>
          <p className="mt-6 hidden items-center gap-2 font-mono text-[11px] text-zinc-500 lg:flex">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ef4423]" />
            Click any book in the stack to inspect its cover
          </p>
        </div>

        {/* Right: 3D Pulled-Out Cover + Stacked Volumes */}
        <div className="relative flex flex-col items-center justify-end gap-10 md:flex-row md:items-end md:justify-center lg:justify-end">
          {/* Pulled-Out Active 3D Hardcover Book */}
          <div className="relative z-20 flex flex-col items-center">
            {/* Floating Callout Badge */}
            <div className="mb-1 flex flex-col items-center">
              <BookLink
                href={activeHref}
                className="group rounded-xl border border-zinc-700/80 bg-[#141418]/95 px-4 py-2.5 shadow-2xl backdrop-blur transition hover:border-[#ef4423]/70"
              >
                <div className="font-mono text-[11px] font-semibold tracking-wider text-zinc-300">
                  {activeNumber} / {selectedBook.title.toUpperCase()}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#ef4423] group-hover:underline">
                  {activeResume.isResume ? `Continue Ch. ${activeResume.index + 1}` : "Start reading"}{" "}
                  <ArrowRight size={13} />
                </div>
              </BookLink>
              <div className="h-6 w-px bg-zinc-500/70" />
              <div className="h-2 w-2 rounded-full border border-white bg-zinc-950 shadow-[0_0_8px_rgba(255,255,255,0.7)]" />
            </div>

            {/* Tilted 3D Book with Broad Cover Image + Cream Page Block */}
            <BookLink
              key={selectedBook.slug}
              href={activeHref}
              aria-label={`Open ${selectedBook.title}`}
              className="group relative block -rotate-[6deg] transition duration-300 hover:-translate-y-2 hover:-rotate-[4deg]"
            >
              <div className="relative flex items-stretch">
                {/* Broad Front Cover (Actual Cover Image) */}
                <div
                  className={`relative h-[285px] w-[190px] overflow-hidden rounded-l-sm rounded-r-[3px] bg-gradient-to-b ${selectedBook.color} shadow-[0_24px_45px_rgba(0,0,0,0.85)] ring-1 ring-white/25 sm:h-[315px] sm:w-[210px]`}
                >
                  {selectedBook.cover ? (
                    <img
                      src={selectedBook.cover}
                      alt={`${selectedBook.title} cover`}
                      width={440}
                      height={660}
                      loading="eager"
                      decoding="sync"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-center font-black text-white">
                      {selectedBook.title}
                    </div>
                  )}
                  {/* Left binding hinge + subtle glossy bevel */}
                  <span className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-[linear-gradient(90deg,rgba(0,0,0,.45),rgba(255,255,255,.22)_45%,transparent)]" />
                  <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/15" />
                </div>

                {/* Right 3D Page-Block Thickness */}
                <div
                  className="relative my-[3px] w-4 shrink-0 rounded-r-[2px] border-y border-r border-[#a89f8d] shadow-inner sm:w-5"
                  style={{
                    background:
                      "repeating-linear-gradient(to right, #dfd7c5 0px, #dfd7c5 2px, #c4bba8 2px, #c4bba8 3px)",
                    transform: "skewY(-12deg) translateY(3px)",
                  }}
                />
              </div>
              {/* Bottom 3D Page Edge Lip */}
              <div
                className="ml-2 mr-3 h-2.5 rounded-b-sm border-b border-x border-[#9f9684]"
                style={{
                  background:
                    "repeating-linear-gradient(to bottom, #ddd5c3 0px, #ddd5c3 2px, #bfb5a0 2px, #bfb5a0 3px)",
                  transform: "skewX(42deg)",
                }}
              />
            </BookLink>
          </div>

          {/* Horizontal Stack of Remaining Books */}
          {stackedBooks.length > 0 && (
            <div className="relative z-10 flex flex-col items-center md:items-start">
              {stackedBooks.map((book, idx) => {
                const vis = getVisual(book);
                const stagger = idx % 2 === 0 ? "translate-x-0" : "translate-x-2";
                const doneCount = (progress[book.slug] || []).length;
                return (
                  <button
                    key={book.slug}
                    type="button"
                    onClick={() => onSelectBook(book.slug)}
                    onMouseEnter={() => {
                      preloadCover(book.cover);
                      const res = getResume(book, progress[book.slug] || []);
                      router.prefetch(`/book/${book.slug}/${res.slug}`);
                    }}
                    title={`Inspect ${book.title} (${book.chapters.length} chapters)`}
                    className={`group relative flex items-stretch ${stagger} transition duration-200 hover:-translate-x-2.5 focus:outline-none`}
                  >
                    {/* Colored Hardcover Spine Face */}
                    <div
                      className={`relative flex h-12 w-[235px] items-center justify-between overflow-hidden rounded-l-[4px] bg-gradient-to-b ${vis.spineGradient} px-4 text-left shadow-[inset_0_2px_2px_rgba(255,255,255,0.22),inset_0_-4px_8px_rgba(0,0,0,0.45),0_4px_12px_rgba(0,0,0,0.45)] sm:h-[54px] sm:w-[275px]`}
                    >
                      <div className="flex min-w-0 items-baseline gap-2.5">
                        <span
                          className={`shrink-0 font-black tracking-tight ${
                            vis.code.length > 5 ? "text-sm sm:text-base" : "text-lg sm:text-xl"
                          } ${book.slug === "javascript" ? "text-zinc-950" : "text-white"}`}
                        >
                          {vis.code}
                        </span>
                        <span
                          className={`truncate text-[11px] font-medium leading-tight ${
                            book.slug === "javascript" ? "text-zinc-900/80" : "text-white/80"
                          }`}
                        >
                          {vis.tagline}
                        </span>
                      </div>
                      <div className="ml-2 flex shrink-0 items-center gap-2">
                        {doneCount > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                              book.slug === "javascript"
                                ? "bg-black/15 text-zinc-950"
                                : "bg-black/25 text-white/90"
                            }`}
                          >
                            {doneCount}/{book.chapters.length}
                          </span>
                        )}
                        <SpineMotif motif={vis.motif} />
                      </div>
                    </div>

                    {/* Right 3D Cream Page-Block on Each Stacked Book */}
                    <div
                      className="my-[2px] w-9 shrink-0 rounded-r-[2px] border-y border-r border-[#8d8575] sm:w-11"
                      style={{
                        background:
                          "repeating-linear-gradient(to bottom, #d6cebc 0px, #d6cebc 2px, #b8af9c 2px, #b8af9c 3px)",
                        boxShadow: "inset 3px 0 6px rgba(0,0,0,0.28)",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Matte Dark Pedestal Base + Category Pills + Dot Navigation */}
      <div className="relative border-t border-white/10 bg-gradient-to-b from-[#1a1a1f] via-[#121216] to-[#0a0a0d] px-6 py-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onSelectCategory(item)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  activeCategory === item
                    ? "bg-white text-black shadow"
                    : "border border-zinc-800 bg-zinc-900/90 text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <span className="font-mono">
              {allBooksCount} books · {inProgressCount} in progress
            </span>
            <div className="flex items-center gap-1.5" aria-label="Select book">
              {books.map((b) => {
                const isActive = b.slug === selectedBook.slug;
                return (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => onSelectBook(b.slug)}
                    aria-label={`Show ${b.title}`}
                    className={`h-2 rounded-full transition-all ${
                      isActive ? "w-5 bg-[#ef4423]" : "w-2 bg-zinc-700 hover:bg-zinc-500"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
