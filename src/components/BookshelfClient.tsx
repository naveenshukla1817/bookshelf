"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BookOpen, Code2, LayoutGrid, Library, Search, X } from "lucide-react";
import type { Book } from "@/lib/books";
import { BookLink } from "./BookLink";
import { BookSpine, preloadCover } from "./BookSpine";
import { CodeShelfLogo } from "./CodeShelfLogo";
import { LanguageLogo } from "./LanguageLogo";
import { ShelfDeskProps, ShelfLamp, ShelfPothos, SunlightOverlay, UnderShelfBrackets } from "./ShelfProps";

const SHELF_TIERS = [
  {
    id: "foundations",
    slugs: new Set(["git", "python", "html", "css", "javascript", "typescript", "react"]),
  },
  {
    id: "systems",
    slugs: new Set(["sql", "rest-apis", "linux", "c", "java", "cpp", "dsa"]),
  },
];

function ShelfBookend({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  return (
    <div
      aria-hidden="true"
      className={`hidden shrink-0 items-end sm:flex ${isLeft ? "mr-1 flex-row" : "ml-1 flex-row-reverse"}`}
    >
      <div className="relative h-40 w-3 rounded-t-[3px] border border-zinc-700/70 bg-[#1c1c20] shadow-[0_8px_18px_rgba(0,0,0,0.6)]">
        <span className="absolute inset-y-2 left-0.5 w-px bg-white/10" />
        <span className="absolute left-1/2 top-2.5 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-500/80" />
        <span className="absolute bottom-2.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-500/80" />
      </div>
      <div
        className={`h-1.5 w-4 border-y border-zinc-700/70 bg-[#18181b] ${
          isLeft ? "-ml-px rounded-r-sm border-r" : "-mr-px rounded-l-sm border-l"
        }`}
      />
    </div>
  );
}

function getResumeChapter(book: Book, doneSlugs: string[]) {
  if (!book.chapters.length) return { slug: "01-start", index: 0, isResume: false };
  const nextIdx = book.chapters.findIndex((c) => !doneSlugs.includes(c.slug));
  if (nextIdx === -1) return { slug: book.chapters[0].slug, index: 0, isResume: false };
  return {
    slug: book.chapters[nextIdx].slug,
    index: nextIdx,
    isResume: doneSlugs.length > 0 && nextIdx > 0,
  };
}

export function BookshelfClient({ books }: { books: Book[] }) {
  const router = useRouter();
  const shelfRef = useRef<HTMLElement | null>(null);
  const [category, setCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"shelves" | "list">("shelves");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [progress, setProgress] = useState<Record<string, string[]>>({});
  const [lastRead, setLastRead] = useState<{ bookSlug: string; chapterSlug?: string } | null>(null);

  useEffect(() => {
    const syncStorage = () => {
      try {
        setProgress(JSON.parse(localStorage.getItem("codeshelf_progress") || "{}"));
      } catch {}
      try {
        const raw = localStorage.getItem("codeshelf_last_read");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.bookSlug === "string") {
            setLastRead({ bookSlug: parsed.bookSlug, chapterSlug: parsed.chapterSlug });
          }
        }
      } catch {}
    };
    syncStorage();
    const keyHandler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setSelectedSlug(null);
      }
    };
    window.addEventListener("keydown", keyHandler);
    window.addEventListener("codeshelf-last-read", syncStorage);
    window.addEventListener("codeshelf-progress", syncStorage);
    window.addEventListener("storage", syncStorage);
    return () => {
      window.removeEventListener("keydown", keyHandler);
      window.removeEventListener("codeshelf-last-read", syncStorage);
      window.removeEventListener("codeshelf-progress", syncStorage);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  useEffect(() => {
    books.forEach((book) => preloadCover(book.cover));
    const urls = books
      .map((book) => (book.chapters[0]?.slug ? `/book/${book.slug}/${book.chapters[0].slug}` : null))
      .filter((u): u is string => Boolean(u));
    const timer = window.setTimeout(() => {
      urls.forEach((url) => router.prefetch(url));
    }, 150);
    return () => window.clearTimeout(timer);
  }, [books, router]);

  const categories = ["All", ...Array.from(new Set(books.map((b) => b.category)))];
  const visible = useMemo(
    () => books.filter((b) => category === "All" || b.category === category),
    [books, category]
  );

  useEffect(() => {
    if (selectedSlug && !visible.some((b) => b.slug === selectedSlug)) {
      setSelectedSlug(null);
    }
  }, [visible, selectedSlug]);

  const selectedBook = useMemo(
    () => visible.find((b) => b.slug === selectedSlug) ?? null,
    [visible, selectedSlug]
  );

  const shelfRows = useMemo(() => {
    if (category !== "All") {
      return [{ id: category.toLowerCase(), books: visible }];
    }
    const tiers = SHELF_TIERS.map((tier) => ({
      id: tier.id,
      books: visible.filter((b) => tier.slugs.has(b.slug)),
    }));
    const assigned = new Set(tiers.flatMap((t) => t.books.map((b) => b.slug)));
    const remaining = visible.filter((b) => !assigned.has(b.slug));
    if (remaining.length > 0 && tiers.length > 0) {
      tiers[tiers.length - 1].books.push(...remaining);
    }
    return tiers.filter((t) => t.books.length > 0);
  }, [category, visible]);

  const selectedDone = selectedBook ? progress[selectedBook.slug] || [] : [];
  const selectedResume = selectedBook ? getResumeChapter(selectedBook, selectedDone) : null;

  const lastBook = useMemo(() => {
    const matched = lastRead ? books.find((b) => b.slug === lastRead.bookSlug) : undefined;
    if (matched) {
      const hasChapter = lastRead?.chapterSlug && matched.chapters.some((c) => c.slug === lastRead.chapterSlug);
      const chSlug = hasChapter ? lastRead!.chapterSlug! : getResumeChapter(matched, progress[matched.slug] || []).slug;
      return { title: matched.title, href: `/book/${matched.slug}/${chSlug}` };
    }
    const inProgress = books.find((b) => (progress[b.slug] || []).length > 0);
    if (inProgress) {
      const resume = getResumeChapter(inProgress, progress[inProgress.slug] || []);
      return { title: inProgress.title, href: `/book/${inProgress.slug}/${resume.slug}` };
    }
    return null;
  }, [books, lastRead, progress]);

  const results = useMemo(
    () =>
      books
        .flatMap((book) =>
          book.chapters
            .filter((chapter) => `${book.title} ${chapter.title}`.toLowerCase().includes(query.toLowerCase()))
            .map((chapter) => ({ book, chapter }))
        )
        .slice(0, 10),
    [books, query]
  );

  const previewBookOnShelf = (slug: string) => {
    setViewMode("shelves");
    setSelectedSlug((prev) => (prev === slug ? null : slug));
    shelfRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <main className="min-h-screen">
      <nav className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#121213]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
            <Code2 className="text-[#FF9500]" />
            <span>
              Code<span className="text-blue-400">Shelf</span>
            </span>
          </Link>
          <button
            aria-label="Search library"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-400 hover:border-zinc-600"
          >
            <Search size={16} /> <span className="hidden sm:inline">Search library</span>{" "}
            <kbd className="hidden rounded border border-zinc-700 px-1.5 py-0.5 text-xs sm:inline">Ctrl K</kbd>
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <CodeShelfLogo className="mb-12" />

        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.25em] text-white">Your developer bookshelf</p>
          <h1 className="text-4xl font-black leading-[1.04] tracking-[-0.035em] text-[#dcd9d1] sm:text-6xl">
            Pick a book.
            <br />
            <span className="relative inline-block italic text-white">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 inset-y-0 rounded-full bg-white/[0.08] blur-2xl"
              />
              <span className="relative [text-shadow:0_0_18px_rgba(255,255,255,0.22),0_0_42px_rgba(255,255,255,0.09)]">
                Master the language.
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-zinc-400">
            A structured programming library, from first principles to advanced mastery. Click any book on the shelf to
            inspect its cover and start reading.
          </p>
        </div>

        <div className="mb-7 flex flex-wrap items-center justify-center gap-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                category === item
                  ? "bg-white text-black"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <section ref={shelfRef}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Programming languages</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {selectedBook
                  ? "Click the cover or Start reading below to open chapters."
                  : "Click any spine on the shelf to preview its cover."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-500">{visible.length} books</span>
              <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900/90 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("shelves")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    viewMode === "shelves" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Library size={13} /> Shelves
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    viewMode === "list" ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <LayoutGrid size={13} /> List
                </button>
              </div>
            </div>
          </div>

          {viewMode === "shelves" ? (
            <div className="relative space-y-6 overflow-hidden rounded-3xl border border-zinc-800/80 bg-[#141416] px-3 pb-7 pt-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:px-6">
              <SunlightOverlay />
              {shelfRows.map((row, rowIndex) => {
                const rowSelected =
                  selectedBook && row.books.some((b) => b.slug === selectedBook.slug) ? selectedBook : null;
                return (
                  <div key={row.id} className="relative z-10">
                    <div className="overflow-x-auto pb-1 pt-3">
                      <div className="mx-auto w-max min-w-full">
                        <div className="flex items-end justify-center gap-[7px] px-2">
                          {rowIndex === 0 ? (
                            <div className="hidden shrink-0 items-end lg:flex">
                              <ShelfLamp />
                              <ShelfPothos align="left" />
                            </div>
                          ) : (
                            <ShelfBookend side="left" />
                          )}
                          {row.books.map((book, index) => {
                            const doneSlugs = progress[book.slug] || [];
                            const doneCount = book.chapters.filter((c) => doneSlugs.includes(c.slug)).length;
                            const resume = getResumeChapter(book, doneSlugs);
                            return (
                              <BookSpine
                                key={book.slug}
                                book={book}
                                index={index}
                                lean={row.books.length > 1 && index === row.books.length - 1}
                                expanded={selectedSlug === book.slug}
                                onSelect={() => setSelectedSlug((prev) => (prev === book.slug ? null : book.slug))}
                                resumeSlug={resume.slug}
                                doneCount={doneCount}
                              />
                            );
                          })}
                          {rowIndex === 1 ? <ShelfDeskProps lastBook={lastBook} /> : <ShelfBookend side="right" />}
                        </div>
                        <div className="wood-plank relative h-3.5 rounded-full">
                          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-amber-200/20" />
                        </div>
                        <UnderShelfBrackets />
                      </div>
                    </div>

                    {rowSelected && selectedResume && (
                      <div className="relative z-10 mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/85 p-5 shadow-xl backdrop-blur sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <LanguageLogo slug={rowSelected.slug} className="h-5 w-5 shrink-0" />
                            <span className="inline-flex items-center gap-1 font-semibold text-blue-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                              Beginner → Advanced
                            </span>
                            <span className="text-zinc-700">•</span>
                            <span>{rowSelected.chapters.length} chapters</span>
                            <span className="text-zinc-700">•</span>
                            <span>
                              {selectedDone.length}/{rowSelected.chapters.length} done
                            </span>
                          </div>
                          <h3 className="text-xl font-extrabold tracking-tight text-white">{rowSelected.title}</h3>
                          <p className="mt-1 max-w-2xl text-sm leading-6 text-zinc-400">{rowSelected.description}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <BookLink
                            href={`/book/${rowSelected.slug}/${selectedResume.slug}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-blue-500 hover:bg-blue-500"
                          >
                            {selectedResume.isResume ? `Continue Ch. ${selectedResume.index + 1}` : "Start reading"}{" "}
                            <ArrowUpRight size={16} />
                          </BookLink>
                          <button
                            type="button"
                            onClick={() => setSelectedSlug(null)}
                            aria-label="Close book preview"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-zinc-600 hover:text-white"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((book) => {
                const doneSlugs = progress[book.slug] || [];
                const resume = getResumeChapter(book, doneSlugs);
                return (
                  <div
                    key={book.slug}
                    className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-600"
                  >
                    {book.cover && (
                      <button
                        type="button"
                        onClick={() => previewBookOnShelf(book.slug)}
                        className="h-28 w-[75px] shrink-0 overflow-hidden rounded-md ring-1 ring-white/15 transition hover:scale-[1.03]"
                        title="Show on shelf"
                      >
                        <img
                          src={book.cover}
                          alt={`${book.title} cover`}
                          width={440}
                          height={660}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-blue-400">
                            <LanguageLogo slug={book.slug} className="h-4 w-4 shrink-0" />
                            {book.tag}
                          </span>
                          <span className="text-zinc-500">
                            {doneSlugs.length}/{book.chapters.length} done
                          </span>
                        </div>
                        <h3 className="mt-1 truncate font-bold text-white">{book.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-400">{book.description}</p>
                      </div>
                      <BookLink
                        href={`/book/${book.slug}/${resume.slug}`}
                        className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300"
                      >
                        {resume.isResume ? `Continue Ch. ${resume.index + 1}` : "Open book"} <ArrowUpRight size={14} />
                      </BookLink>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-14">
          <h2 className="mb-5 text-xl font-bold">Quick index</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((book) => {
              const doneSlugs = progress[book.slug] || [];
              const resume = getResumeChapter(book, doneSlugs);
              const isSelected = selectedSlug === book.slug;
              return (
                <div
                  key={book.slug}
                  onClick={() => previewBookOnShelf(book.slug)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      previewBookOnShelf(book.slug);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border p-5 transition duration-150 ${
                    isSelected
                      ? "border-blue-500/70 bg-zinc-900"
                      : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-900"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/90 p-1.5">
                        <LanguageLogo slug={book.slug} className="h-6 w-6" />
                      </span>
                      <span className="text-xs font-bold tracking-wide text-blue-400">{book.tag}</span>
                    </div>
                    <span className="text-xs text-zinc-500">
                      {doneSlugs.length}/{book.chapters.length} done
                    </span>
                  </div>
                  <h3 className="font-bold text-white">{book.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{book.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">
                      {isSelected ? "Cover open on shelf" : "Click to preview cover"}
                    </span>
                    <BookLink
                      href={`/book/${book.slug}/${resume.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300"
                    >
                      Open <ArrowUpRight size={13} />
                    </BookLink>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[15vh]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-zinc-700 bg-zinc-950 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <Search className="text-zinc-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search languages and chapters..."
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
              />
              <button aria-label="Close search" onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 max-h-80 overflow-y-auto">
              {query.trim() ? (
                results.map(({ book, chapter }) => (
                  <BookLink
                    key={`${book.slug}-${chapter.slug}`}
                    onClick={() => setSearchOpen(false)}
                    href={`/book/${book.slug}/${chapter.slug}`}
                    className="flex items-center justify-between rounded-lg px-3 py-3 text-sm hover:bg-zinc-900"
                  >
                    <span>
                      {chapter.title}
                      <small className="ml-2 text-zinc-500">{book.title}</small>
                    </span>
                    <BookOpen size={15} className="text-zinc-500" />
                  </BookLink>
                ))
              ) : (
                <p className="px-3 py-6 text-sm text-zinc-500">Type a language or topic to find a chapter.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
