export interface BookAccent {
  hex: string;
  textHex: string;
  softBg: string;
  softBorder: string;
  btnText: string;
}

export const DEFAULT_ACCENT: BookAccent = {
  hex: "#d97706",
  textHex: "#fbbf24",
  softBg: "rgba(217, 119, 6, 0.14)",
  softBorder: "rgba(245, 158, 11, 0.35)",
  btnText: "#09090b",
};

export const BOOK_ACCENTS: Record<string, BookAccent> = {
  git: {
    hex: "#ea580c",
    textHex: "#fb923c",
    softBg: "rgba(234, 88, 12, 0.14)",
    softBorder: "rgba(251, 146, 60, 0.38)",
    btnText: "#ffffff",
  },
  python: {
    hex: "#f97316",
    textHex: "#fdba74",
    softBg: "rgba(249, 115, 22, 0.14)",
    softBorder: "rgba(251, 146, 60, 0.38)",
    btnText: "#09090b",
  },
  html: {
    hex: "#10b981",
    textHex: "#34d399",
    softBg: "rgba(16, 185, 129, 0.14)",
    softBorder: "rgba(52, 211, 153, 0.36)",
    btnText: "#09090b",
  },
  css: {
    hex: "#6366f1",
    textHex: "#a5b4fc",
    softBg: "rgba(99, 102, 241, 0.15)",
    softBorder: "rgba(129, 140, 248, 0.38)",
    btnText: "#ffffff",
  },
  javascript: {
    hex: "#eab308",
    textHex: "#fde047",
    softBg: "rgba(234, 179, 8, 0.14)",
    softBorder: "rgba(250, 204, 21, 0.38)",
    btnText: "#09090b",
  },
  typescript: {
    hex: "#3b82f6",
    textHex: "#93c5fd",
    softBg: "rgba(59, 130, 246, 0.15)",
    softBorder: "rgba(96, 165, 250, 0.38)",
    btnText: "#ffffff",
  },
  react: {
    hex: "#06b6d4",
    textHex: "#67e8f9",
    softBg: "rgba(6, 182, 212, 0.14)",
    softBorder: "rgba(34, 211, 238, 0.38)",
    btnText: "#09090b",
  },
  sql: {
    hex: "#ef4444",
    textHex: "#fca5a5",
    softBg: "rgba(239, 68, 68, 0.14)",
    softBorder: "rgba(248, 113, 113, 0.38)",
    btnText: "#ffffff",
  },
  "rest-apis": {
    hex: "#22c55e",
    textHex: "#86efac",
    softBg: "rgba(34, 197, 94, 0.14)",
    softBorder: "rgba(74, 222, 128, 0.36)",
    btnText: "#09090b",
  },
  linux: {
    hex: "#f59e0b",
    textHex: "#fcd34d",
    softBg: "rgba(245, 158, 11, 0.15)",
    softBorder: "rgba(251, 191, 36, 0.38)",
    btnText: "#09090b",
  },
  c: {
    hex: "#8b5cf6",
    textHex: "#c4b5fd",
    softBg: "rgba(139, 92, 246, 0.15)",
    softBorder: "rgba(167, 139, 250, 0.38)",
    btnText: "#ffffff",
  },
  java: {
    hex: "#e11d48",
    textHex: "#fda4af",
    softBg: "rgba(225, 29, 72, 0.14)",
    softBorder: "rgba(251, 113, 133, 0.38)",
    btnText: "#ffffff",
  },
  cpp: {
    hex: "#0ea5e9",
    textHex: "#7dd3fc",
    softBg: "rgba(14, 165, 233, 0.14)",
    softBorder: "rgba(56, 189, 248, 0.38)",
    btnText: "#09090b",
  },
  dsa: {
    hex: "#a855f7",
    textHex: "#d8b4fe",
    softBg: "rgba(168, 85, 247, 0.15)",
    softBorder: "rgba(192, 132, 252, 0.38)",
    btnText: "#ffffff",
  },
};

export function getBookAccent(slug: string): BookAccent {
  return BOOK_ACCENTS[slug] ?? DEFAULT_ACCENT;
}
