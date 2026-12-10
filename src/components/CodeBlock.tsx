"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CodeBlock({ html, raw, filename }: { html: string; raw: string; filename: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-zinc-800 bg-[#0e0e11]">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
        <div className="flex items-center gap-4">
          <div className="flex gap-2"><span className="h-3 w-3 rounded-full bg-red-500" /><span className="h-3 w-3 rounded-full bg-amber-500" /><span className="h-3 w-3 rounded-full bg-emerald-500" /></div>
          <span className="font-mono text-sm text-zinc-400">{filename}</span>
        </div>
        <button onClick={copy} className="flex items-center gap-2 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-700">
          {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="hljs-pre overflow-x-auto p-6 text-[0.9rem] leading-7"><code className="hljs" dangerouslySetInnerHTML={{ __html: html }} /></pre>
    </div>
  );
}
