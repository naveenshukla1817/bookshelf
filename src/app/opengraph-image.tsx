import { ImageResponse } from "next/og";

export const alt = "CodeShelf — Structured Programming Bookshelf";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0e0e10",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              backgroundColor: "#f59e0b",
            }}
          />
          <span style={{ fontSize: "26px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Code<span style={{ color: "#fbbf24" }}>Shelf</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span
            style={{
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: "#fbbf24",
              textTransform: "uppercase",
            }}
          >
            Your Developer Bookshelf
          </span>
          <span style={{ fontSize: "72px", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            Pick a book. Master the language.
          </span>
          <span style={{ fontSize: "26px", color: "#a1a1aa", maxWidth: "920px", lineHeight: 1.4 }}>
            14 structured programming books, 334 chapters, visual SVG diagrams, math rendering, and guided practice.
          </span>
        </div>

        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
          {["Git", "Python", "TypeScript", "React", "SQL", "REST APIs", "Linux", "DSA"].map((tag) => (
            <span
              key={tag}
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                border: "1px solid #27272a",
                backgroundColor: "#18181b",
                fontSize: "18px",
                fontWeight: 600,
                color: "#e4e4e7",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
