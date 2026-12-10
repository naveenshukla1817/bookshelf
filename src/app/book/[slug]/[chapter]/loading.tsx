export default function ChapterLoading() {
  return (
    <main className="min-h-screen bg-[#0b0b0d]">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-800 bg-[#0b0b0d]/95 px-5 backdrop-blur">
        <div className="flex items-center gap-4">
          <div className="h-9 w-36 animate-pulse rounded-lg bg-zinc-800" />
          <div className="h-5 w-14 animate-pulse rounded bg-zinc-800" />
          <div className="h-5 w-32 animate-pulse rounded bg-zinc-800" />
        </div>
        <div className="hidden h-4 w-24 animate-pulse rounded bg-zinc-800 sm:block" />
      </header>
      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="hidden border-r border-zinc-800 bg-[#0b0b0d] p-4 lg:block">
          <div className="h-36 animate-pulse rounded-xl bg-zinc-900" />
          <div className="mt-5 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-11 animate-pulse rounded-xl bg-zinc-900/70" />
            ))}
          </div>
        </aside>
        <article className="mx-auto w-full max-w-[880px] px-6 py-12 lg:px-10">
          <div className="mb-5 flex items-center gap-3">
            <div className="h-4 w-28 animate-pulse rounded bg-zinc-800" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-800" />
            <div className="h-4 w-20 animate-pulse rounded bg-zinc-800" />
          </div>
          <div className="h-10 w-3/4 animate-pulse rounded-lg bg-zinc-800" />
          <div className="mt-4 h-6 w-full animate-pulse rounded bg-zinc-900" />
          <div className="mt-2 h-6 w-5/6 animate-pulse rounded bg-zinc-900" />
          <div className="mt-10 space-y-4 border-t border-zinc-800 pt-8">
            <div className="h-4 w-full animate-pulse rounded bg-zinc-900" />
            <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-900" />
            <div className="h-40 w-full animate-pulse rounded-2xl bg-zinc-900" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-900" />
          </div>
        </article>
      </div>
    </main>
  );
}
