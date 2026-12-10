"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import type { Book } from "@/lib/books";
import { BookLink } from "./BookLink";

const HEIGHTS = ["h-72", "h-80", "h-[21rem]", "h-72", "h-[17rem]", "h-[19.5rem]", "h-80"];
const preloadedCovers = new Map<string, HTMLImageElement>();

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
}: {
  book: Book;
  index: number;
  lean?: boolean;
  expanded: boolean;
  onSelect: () => void;
  resumeSlug: string;
}) {
  const router = useRouter();
  const itemRef = useRef<HTMLDivElement | null>(null);
  const targetHref = `/book/${book.slug}/${resumeSlug}`;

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
      className={`relative shrink-0 transition-[width,height,margin,transform] duration-300 ease-out ${
        expanded
          ? "w-[216px] h-[324px] mx-2"
          : `w-16 ${HEIGHTS[index % HEIGHTS.length]} ${lean ? "ml-14 mr-2 origin-bottom-left -rotate-[9deg]" : ""}`
      }`}
    >
      {expanded && book.cover ? (
        <div
          className={`group relative h-full w-full overflow-hidden rounded-md bg-gradient-to-b ${book.color} shadow-[0_18px_40px_rgba(0,0,0,0.75)] ring-1 ring-white/20 transition-transform duration-300`}
        >
          <BookLink
            href={targetHref}
            aria-label={`Open ${book.title}`}
            className="block h-full w-full"
          >
            <img
              src={book.cover}
              alt={`${book.title} cover`}
              width={440}
              height={660}
              loading="eager"
              decoding="sync"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
            {/* Realistic book spine crease on the left edge */}
            <span className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-[linear-gradient(90deg,rgba(0,0,0,.45),rgba(255,255,255,.18)_45%,transparent)]" />
            <span className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition duration-200 group-hover:opacity-100">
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
          title={`${book.title}: ${book.chapters.length} chapters`}
          className={`relative flex h-full w-full flex-col items-center rounded-md bg-gradient-to-b ${book.color} px-1 pb-3 pt-4 text-white transition duration-200 hover:brightness-110 active:scale-[0.98] [text-shadow:0_1px_2px_rgb(0_0_0/.45)] ${
            lean ? "hover:-translate-y-1" : "hover:-translate-y-3"
          }`}
        >
          <span className="pointer-events-none absolute inset-0 rounded-md bg-[linear-gradient(90deg,rgba(0,0,0,.22),rgba(255,255,255,.22)_20%,transparent_45%,rgba(0,0,0,.18))]" />
          <span className="relative flex min-h-0 flex-1 items-center justify-center">
            <span className="max-h-full text-center text-[15px] font-bold leading-[1.15] [writing-mode:vertical-rl]">
              {book.title}
            </span>
          </span>
          <span className="relative mt-2 text-[11px] font-bold opacity-85">{book.tag}</span>
          <span className="relative mt-1 flex gap-1 opacity-75" aria-hidden="true">
            <span className="h-1 w-1 rounded-full bg-current" />
            <span className="h-1 w-1 rounded-full bg-current" />
            <span className="h-1 w-1 rounded-full bg-current" />
          </span>
        </button>
      )}
    </div>
  );
}
