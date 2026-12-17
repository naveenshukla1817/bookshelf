"use client";
import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import type { TocItem } from "@/lib/toc";

export function ReaderToc({
  items,
  variant = "desktop",
}: {
  items: TocItem[];
  variant?: "mobile" | "desktop";
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    setActiveId(items[0].id);

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-84px 0px -65% 0px", threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  if (variant === "mobile") {
    return (
      <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-zinc-300"
        >
          <span className="inline-flex items-center gap-2">
            <List size={14} className="text-blue-400" />
            On this page ({items.length})
          </span>
          <ChevronDown
            size={15}
            className={`text-zinc-400 transition-transform duration-200 ${mobileOpen ? "rotate-180" : ""}`}
          />
        </button>
        {mobileOpen && (
          <ul className="space-y-1 border-t border-zinc-800 px-3 py-2.5">
            {items.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => {
                      setActiveId(item.id);
                      setMobileOpen(false);
                    }}
                    className={`block rounded-lg px-2.5 py-1.5 text-sm transition ${
                      active ? "bg-blue-500/10 font-semibold text-blue-400" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  return (
    <aside aria-label="On this page" className="hidden pr-6 xl:block">
      <div className="sticky top-24 border-l border-zinc-800 pl-4 pt-2">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
          On this page
        </p>
        <ul className="space-y-2 text-xs">
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`block leading-5 transition ${
                    active ? "font-semibold text-blue-400" : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
