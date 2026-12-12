import { ImageResponse } from "next/og";
import { getAllBooks, getBook, getChapter } from "@/lib/books";
import { getBookAccent } from "@/lib/accents";

export const alt = "CodeShelf Chapter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllBooks().flatMap((book) => book.chapters.map((chapter) => ({ slug: book.slug, chapter: chapter.slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>;
}) {
  const { slug, chapter: chapterSlug } = await params;
  const book = getBook(slug);
  const chapter = getChapter(slug, chapterSlug);
  const accent = getBookAccent(slug);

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
          borderTop: `8px solid ${accent.hex}`,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "24px", fontWeight: 800 }}>
            Code<span style={{ color: "#fbbf24" }}>Shelf</span>
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: "9999px",
              border: `1px solid ${accent.hex}`,
              color: accent.textHex,
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {book?.title || slug} · {chapter?.level || "Beginner"}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span style={{ fontSize: "22px", fontWeight: 700, color: accent.textHex }}>
            Chapter {chapter?.number ?? 1} of {book?.chapters.length ?? 1}
          </span>
          <span style={{ fontSize: "62px", fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            {chapter?.cleanTitle || chapterSlug}
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", color: "#a1a1aa", fontSize: "22px" }}>
          <span>{book?.category || "Programming"}</span>
          <span>{chapter?.readTime || "6 min"} read</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
