"use client";
import { useEffect, useState } from "react";

export function useProgress(bookSlug: string): string[] {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      try {
        const data = JSON.parse(localStorage.getItem("codeshelf_progress") || "{}");
        setDone(Array.isArray(data[bookSlug]) ? data[bookSlug] : []);
      } catch {
        setDone([]);
      }
    };
    read();
    window.addEventListener("codeshelf-progress", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("codeshelf-progress", read);
      window.removeEventListener("storage", read);
    };
  }, [bookSlug]);
  return done;
}
