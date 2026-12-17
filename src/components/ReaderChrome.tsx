"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Check, ChevronDown } from "lucide-react";
import type { ChapterLevel } from "@/lib/books";
import { useProgress } from "./useProgress";
import { LanguageLogo } from "./LanguageLogo";

export type SidebarChapterItem = {
  slug: string;
  number: number;
  title: string;
  level: ChapterLevel;
};

const LEVEL_GROUPS: { level: ChapterLevel; dotClass: string; textClass: string }[] = [
  { level: "Beginner", dotClass: "bg-emerald-400", textClass: "text-emerald-300" },
  { level: "Intermediate", dotClass: "bg-amber-400", textClass: "text-amber-300" },
  { level: "Advanced", dotClass: "bg-rose-400", textClass: "text-rose-300" },
];

function pct(done: string[], chapters: SidebarChapterItem[]) {
  if (!chapters.length) return 0;
  const n = chapters.filter((c) => done.includes(c.slug)).length;
  return Math.round((n / chapters.length) * 100);
}

export function ReaderTopBar({
  bookSlug,
  title,
  chapters,
}: {
  bookSlug: string;
  tag?: string;
  title: string;
  chapters: SidebarChapterItem[];
}) {
  const done = useProgress(bookSlug);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-800 bg-[#111113]/95 px-5 backdrop-blur">
      <div className="flex min-w-0 items-center gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
        >
          <ArrowLeft size={16} /> Back to Shelf
        </Link>
        <div className="flex min-w-0 items-center gap-2.5">
          <LanguageLogo slug={bookSlug} className="h-6 w-6 shrink-0" />
          <span className="truncate font-bold">{title}</span>
        </div>
      </div>
      <span className="hidden shrink-0 font-mono text-sm text-zinc-400 sm:block">{pct(done, chapters)}% Complete</span>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-zinc-800/70">
        <div className="h-full bg-blue-500 transition-[width] duration-75" style={{ width: `${scrollPct}%` }} />
      </div>
    </header>
  );
}

export function ReaderSidebar({
  bookSlug,
  title,
  category,
  color,
  chapters,
  current,
}: {
  bookSlug: string;
  tag?: string;
  title: string;
  category: string;
  color: string;
  chapters: SidebarChapterItem[];
  current: string;
}) {
  const done = useProgress(bookSlug);
  const p = pct(done, chapters);
  const [mobileOpen, setMobileOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);
  const activeItem = chapters.find((c) => c.slug === current) ?? chapters[0];
  const activeTitle = activeItem?.title || "Chapters";
  const activeNum = activeItem?.number ?? 1;
  const scrollStorageKey = `codeshelf_sb_${bookSlug}`;

  const saveSidebarScroll = () => {
    try {
      if (asideRef.current) {
        sessionStorage.setItem(scrollStorageKey, String(asideRef.current.scrollTop));
      }
    } catch {}
  };

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const aside = asideRef.current;
      const link = activeLinkRef.current;
      if (!aside) return;

      try {
        const saved = sessionStorage.getItem(scrollStorageKey);
        if (saved !== null) {
          aside.scrollTop = Number(saved) || 0;
        }
      } catch {}

      if (link) {
        const asideRect = aside.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        if (linkRect.top < asideRect.top) {
          aside.scrollTop -= asideRect.top - linkRect.top + 12;
        } else if (linkRect.bottom > asideRect.bottom) {
          aside.scrollTop += linkRect.bottom - asideRect.bottom + 12;
        }
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [current, mobileOpen, scrollStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "codeshelf_last_read",
        JSON.stringify({
          bookSlug,
          bookTitle: title,
          chapterSlug: current,
          chapterTitle: activeTitle,
          at: Date.now(),
        })
      );
      window.dispatchEvent(new Event("codeshelf-last-read"));
    } catch {}
  }, [bookSlug, title, current, activeTitle]);

  const grouped = LEVEL_GROUPS.map((group) => ({
    ...group,
    items: chapters.filter((c) => c.level === group.level),
  })).filter((g) => g.items.length > 0);

  return (
    <aside
      ref={asideRef}
      onScroll={saveSidebarScroll}
      className="border-b border-zinc-800 bg-[#101012] lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r"
    >
      <div className={`bg-gradient-to-br ${color} p-5 text-white lg:p-6`}>
        <div className="mb-2 flex items-center justify-end lg:mb-3">
          <span className="text-xs font-medium text-white/85">{category}</span>
        </div>
        <h2 className="text-lg font-extrabold leading-tight lg:text-xl">{title}</h2>
        <div className="mt-4 flex items-center justify-between text-xs text-white/85 lg:mt-5">
          <span>Course Progress</span>
          <span className="font-semibold">{p}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/30">
          <div className="h-full rounded-full bg-white/90 transition-all" style={{ width: `${p}%` }} />
        </div>
      </div>

      {/* Collapsible toggle on mobile/tablet; always hidden on desktop */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        aria-controls="reader-chapter-list"
        className="flex w-full items-center justify-between gap-3 border-t border-zinc-800/80 bg-zinc-950/70 px-5 py-3.5 text-left text-sm font-semibold text-zinc-200 transition hover:bg-zinc-900 lg:hidden"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <BookOpen size={16} className="shrink-0 text-blue-400" />
          <span className="truncate">
            Ch. {activeNum}/{chapters.length}: {activeTitle}
          </span>
        </span>
        <ChevronDown
          size={17}
          className={`shrink-0 text-zinc-400 transition-transform duration-200 ${mobileOpen ? "rotate-180" : ""}`}
        />
      </button>

      <nav
        id="reader-chapter-list"
        aria-label="Book chapters"
        className={`${mobileOpen ? "block max-h-80 overflow-y-auto border-t border-zinc-800/80" : "hidden"} space-y-5 p-4 lg:block lg:max-h-none`}
      >
        {grouped.map((group) => (
          <div key={group.level}>
            <div className="mb-2 flex items-center justify-between px-2">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${group.textClass}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${group.dotClass}`} />
                {group.level}
              </span>
              <span className="text-[11px] font-medium text-zinc-500">{group.items.length}</span>
            </div>
            <div className="space-y-1">
              {group.items.map((c) => {
                const isDone = done.includes(c.slug);
                const active = c.slug === current;
                return (
                  <Link
                    key={c.slug}
                    ref={active ? activeLinkRef : undefined}
                    href={`/book/${bookSlug}/${c.slug}`}
                    prefetch={true}
                    onClick={() => {
                      saveSidebarScroll();
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition duration-150 ${
                      active
                        ? "border-zinc-700 bg-zinc-800/80 font-semibold text-white"
                        : "border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        isDone ? "border-emerald-500 bg-emerald-500 text-black" : "border-zinc-600"
                      }`}
                    >
                      {isDone && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 leading-snug">
                      <span className="mr-1.5 font-mono text-xs text-zinc-500">
                        {String(c.number).padStart(2, "0")}.
                      </span>
                      {c.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
