"use client";
import { CheckCircle2 } from "lucide-react";
import { useProgress } from "./useProgress";

export function ProgressButton({ bookSlug, chapterSlug }: { bookSlug: string; chapterSlug: string }) {
  const doneList = useProgress(bookSlug);
  const done = doneList.includes(chapterSlug);
  function toggle() {
    let data: Record<string, string[]> = {};
    try { data = JSON.parse(localStorage.getItem("codeshelf_progress") || "{}"); } catch {}
    const current = data[bookSlug] || [];
    data[bookSlug] = done ? current.filter((item) => item !== chapterSlug) : Array.from(new Set([...current, chapterSlug]));
    try { localStorage.setItem("codeshelf_progress", JSON.stringify(data)); } catch {}
    window.dispatchEvent(new Event("codeshelf-progress"));
  }
  return (
    <button onClick={toggle} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${done ? "border-emerald-800 bg-emerald-950/40 text-emerald-300" : "border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white"}`}>
      <CheckCircle2 size={16} />{done ? "Completed" : "Mark as completed"}
    </button>
  );
}
