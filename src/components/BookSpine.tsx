"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import type { Book } from "@/lib/books";
import { BookLink } from "./BookLink";

const HEIGHTS = ["h-72", "h-80", "h-[21rem]", "h-72", "h-[17rem]", "h-[19.5rem]", "h-80"];
const preloadedCovers = new Map<string, HTMLImageElement>();

type SpineStyle = {
  shortTitle: string;
  tagline: string;
  gradient: string;
  darkInk?: boolean;
  motif: "cross" | "dome" | "blocks" | "burst" | "quarter" | "grid";
};

const SPINE_STYLES: Record<string, SpineStyle> = {
  git: {
    shortTitle: "Git & GitHub",
    tagline: "Branch. Merge. Ship.",
    gradient: "from-[#ece8dd] via-[#dad5c7] to-[#b5afa0]",
    darkInk: true,
    motif: "cross",
  },
  python: {
    shortTitle: "Python",
    tagline: "Fundamentals to Advanced",
    gradient: "from-[#f05626] via-[#d94318] to-[#9a2a0b]",
    motif: "cross",
  },
  html: {
    shortTitle: "HTML5",
    tagline: "Structure the Web",
    gradient: "from-[#218777] via-[#17685b] to-[#0f453d]",
    darkInk: true,
    motif: "dome",
  },
  css: {
    shortTitle: "CSS3",
    tagline: "Styling the Web",
    gradient: "from-[#2563eb] via-[#1d4ed8] to-[#173680]",
    motif: "blocks",
  },
  javascript: {
    shortTitle: "JavaScript",
    tagline: "Make It Interactive",
    gradient: "from-[#d4d422] via-[#b3b415] to-[#7c7d0b]",
    darkInk: true,
    motif: "burst",
  },
  typescript: {
    shortTitle: "TypeScript",
    tagline: "Write Better JS",
    gradient: "from-[#2563eb] via-[#1e40af] to-[#172554]",
    motif: "grid",
  },
  react: {
    shortTitle: "React",
    tagline: "Components & Hooks",
    gradient: "from-[#0891b2] via-[#155e75] to-[#0f172a]",
    motif: "quarter",
  },
  sql: {
    shortTitle: "SQL",
    tagline: "Store. Query. Manage.",
    gradient: "from-[#dc2626] via-[#b91c1c] to-[#7f1d1d]",
    motif: "dome",
  },
  "rest-apis": {
    shortTitle: "REST APIs",
    tagline: "Build Scalable APIs",
    gradient: "from-[#15803d] via-[#166534] to-[#052e16]",
    motif: "blocks",
  },
  linux: {
    shortTitle: "Linux & Bash",
    tagline: "Master the Terminal",
    gradient: "from-[#f59e0b] via-[#d97706] to-[#92400e]",
    darkInk: true,
    motif: "burst",
  },
  c: {
    shortTitle: "C Programming",
    tagline: "Build. Compile. Run.",
    gradient: "from-[#9b8cb3] via-[#7c6d94] to-[#56496b]",
    darkInk: true,
    motif: "cross",
  },
  java: {
    shortTitle: "Java",
    tagline: "Write Once, Run Anywhere.",
    gradient: "from-[#ce2034] via-[#a61526] to-[#6f0b17]",
    darkInk: true,
    motif: "quarter",
  },
  cpp: {
    shortTitle: "C++",
    tagline: "Zero-Cost Power.",
    gradient: "from-[#06b6d4] via-[#0284c7] to-[#075985]",
    motif: "grid",
  },
  dsa: {
    shortTitle: "DSA",
    tagline: "Think. Code. Optimize.",
    gradient: "from-[#7e22ce] via-[#6b21a8] to-[#3b0764]",
    motif: "cross",
  },
};

function SpineArtwork({ motif, darkInk }: { motif: SpineStyle["motif"]; darkInk?: boolean }) {
  const strokeTone = darkInk ? "text-zinc-950/45" : "text-white/35";
  const fillTone = darkInk ? "text-zinc-950/65" : "text-white/25";

  switch (motif) {
    case "burst":
      return (
        <svg viewBox="0 0 64 64" className="pointer-events-none absolute -right-2 bottom-10 h-14 w-14 text-zinc-950/85" fill="currentColor" aria-hidden="true">
          <path d="M32 2l5.6 18.2L55 10l-10.2 17.2L62 32l-17.2 4.8L55 54l-17.4-10.2L32 62l-5.6-18.2L9 54l10.2-17.2L2 32l17.2-4.8L9 10l17.4 10.2z" />
        </svg>
      );
    case "cross":
      return (
        <svg viewBox="0 0 40 40" className={`pointer-events-none absolute bottom-11 right-2 h-8 w-8 ${strokeTone}`} stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" fill="none" aria-hidden="true">
          <line x1="20" y1="3" x2="20" y2="37" />
          <line x1="3" y1="20" x2="37" y2="20" />
        </svg>
      );
    case "dome":
      return (
        <svg viewBox="0 0 64 64" className="pointer-events-none absolute -right-3 bottom-8 h-14 w-14 text-zinc-950/50" fill="currentColor" aria-hidden="true">
          <path d="M10 58a22 22 0 0 1 44 0H10z" />
        </svg>
      );
    case "blocks":
      return (
        <svg viewBox="0 0 64 64" className={`pointer-events-none absolute -right-1 bottom-9 h-14 w-14 ${fillTone}`} fill="currentColor" aria-hidden="true">
          <circle cx="24" cy="40" r="18" />
          <path d="M40 12l20 18H40z" />
        </svg>
      );
    case "quarter":
      return (
        <svg viewBox="0 0 64 64" className="pointer-events-none absolute -bottom-2 -right-2 h-14 w-14 text-zinc-950/55" fill="currentColor" aria-hidden="true">
          <circle cx="48" cy="48" r="32" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={`pointer-events-none absolute bottom-10 right-2 h-10 w-10 ${fillTone}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="6" y="6" width="14" height="14" rx="2" />
          <rect x="24" y="24" width="14" height="14" rx="2" />
        </svg>
      );
  }
}

export function preloadCover(src?: string) {
  if (!src || typeof window === "undefined" || preloadedCovers.has(src)) return;
  const img = new window.Image();
  img.decoding = "async";
  img.src = src;
  preloadedCovers.set(src, img);
  if (typeof img.decode === "function") {
    img.decode().catch(() => {});
  }
}

export function BookSpine({
  book,
  index,
  lean = false,
  expanded,
  onSelect,
  resumeSlug,
  doneCount = 0,
  trackStep = null,
  dimmed = false,
}: {
  book: Book;
  index: number;
  lean?: boolean;
  expanded: boolean;
  onSelect: () => void;
  resumeSlug: string;
  doneCount?: number;
  trackStep?: number | null;
  dimmed?: boolean;
}) {
  const router = useRouter();
  const itemRef = useRef<HTMLDivElement | null>(null);
  const targetHref = `/book/${book.slug}/${resumeSlug}`;
  const totalChapters = book.chapters.length;
  const pct = totalChapters > 0 ? Math.min(100, Math.round((doneCount / totalChapters) * 100)) : 0;
  const isComplete = totalChapters > 0 && doneCount >= totalChapters;
  const style = SPINE_STYLES[book.slug] ?? {
    shortTitle: book.title,
    tagline: book.category,
    gradient: book.color,
    motif: "grid" as const,
  };

  const prefetchBook = () => {
    router.prefetch(targetHref);
    preloadCover(book.cover);
  };

  useEffect(() => {
    if (expanded) {
      prefetchBook();
      itemRef.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [expanded]);

  return (
    <div
      ref={itemRef}
      className={`relative shrink-0 transition-[width,height,margin,transform,opacity] duration-200 ease-out ${
        expanded
          ? "w-[216px] h-[324px] mx-2"
          : `w-16 ${HEIGHTS[index % HEIGHTS.length]} ${lean ? "ml-14 mr-2 origin-bottom-left -rotate-[9deg]" : ""} ${
              dimmed ? "opacity-35 hover:opacity-85" : ""
            }`
      }`}
    >
      {expanded && book.cover ? (
        <div
          className={`group relative h-full w-full overflow-hidden rounded-md bg-gradient-to-b ${style.gradient} shadow-[-12px_10px_28px_rgba(0,0,0,0.75)] ring-1 ring-white/20 transition-transform duration-200`}
        >
          <BookLink
            href={targetHref}
            aria-label={`Open ${book.title}`}
            className="block h-full w-full"
          >
            <Image
              src={book.cover}
              alt={`${book.title} cover`}
              width={440}
              height={660}
              unoptimized
              loading="eager"
              decoding="sync"
              className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.02]"
            />
            <span className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-[linear-gradient(90deg,rgba(0,0,0,.45),rgba(255,255,255,.18)_45%,transparent)]" />
            <span className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-100 transition duration-200 lg:opacity-0 lg:group-hover:opacity-100">
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950/90 px-3 py-1 text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 backdrop-blur">
                Open book <ArrowUpRight size={13} />
              </span>
            </span>
          </BookLink>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            aria-label={`Close ${book.title} preview`}
            title="Close preview"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-zinc-200 backdrop-blur transition hover:bg-black hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onSelect}
          onMouseEnter={prefetchBook}
          onFocus={prefetchBook}
          onTouchStart={prefetchBook}
          aria-expanded={expanded}
          aria-label={`Preview ${book.title}`}
          title={`${book.title}: ${doneCount}/${totalChapters} chapters completed`}
          className={`relative flex h-full w-full flex-col items-center overflow-hidden rounded-md bg-gradient-to-b ${style.gradient} px-1 pb-2.5 pt-3.5 shadow-[-6px_4px_14px_rgba(0,0,0,0.52)] transition duration-200 hover:brightness-110 active:scale-[0.98] ${
            style.darkInk ? "text-zinc-950" : "text-white [text-shadow:0_1px_2px_rgb(0_0_0/.4)]"
          } ${lean ? "hover:-translate-y-1" : "hover:-translate-y-3"}`}
        >
          {/* Hardcover spine cylindrical highlight & edge crease */}
          <span className="pointer-events-none absolute inset-0 rounded-md bg-[linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.26)_18%,rgba(255,255,255,.06)_42%,rgba(0,0,0,.22))]" />
          {/* Subtle top/bottom hardcover groove lines */}
          <span className="pointer-events-none absolute inset-x-0 top-2 h-px bg-black/20" />
          <span className="pointer-events-none absolute inset-x-0 bottom-8 h-px bg-black/20" />
          {trackStep !== null && (
            <span
              aria-label={`Track step ${trackStep}`}
              className="pointer-events-none relative z-10 -mt-1 mb-0.5 rounded-full bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[9.5px] font-bold leading-none text-blue-300 ring-1 ring-blue-400/50"
            >
              #{trackStep}
            </span>
          )}

          {/* Designer geometric cover motif on spine */}
          <SpineArtwork motif={style.motif} darkInk={style.darkInk} />

          {/* Vertical title + subtitle matching editorial spine typography */}
          <span className="relative flex min-h-0 flex-1 items-center justify-center gap-1 py-2">
            <span className="max-h-full text-[15px] font-black leading-none tracking-tight [writing-mode:vertical-rl]">
              {style.shortTitle}
            </span>
            <span className="max-h-full text-[9.5px] font-semibold leading-none tracking-tight opacity-75 [writing-mode:vertical-rl]">
              {style.tagline}
            </span>
          </span>

          <span className="relative mt-1.5 text-[10px] font-extrabold tracking-wider opacity-85">
            {book.tag}
          </span>
          <span className="relative mt-1 flex gap-1 opacity-75" aria-hidden="true">
            <span className="h-1 w-1 rounded-full bg-current" />
            <span className="h-1 w-1 rounded-full bg-current" />
            <span className="h-1 w-1 rounded-full bg-current" />
          </span>

          {/* Subtle 2px bottom reading progress strip */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] ${
              style.darkInk ? "bg-black/15" : "bg-black/30"
            }`}
          >
            {pct > 0 && (
              <span
                className={`block h-full transition-all duration-300 ${
                  isComplete
                    ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.75)]"
                    : style.darkInk
                      ? "bg-zinc-900/85"
                      : "bg-white/90"
                }`}
                style={{ width: `${pct}%` }}
              />
            )}
          </span>
        </button>
      )}
    </div>
  );
}
