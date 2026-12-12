import type { MetadataRoute } from "next";
import { getAllBooks } from "@/lib/books";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://codeshelf-library.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  for (const book of getAllBooks()) {
    for (const chapter of book.chapters) {
      routes.push({
        url: `${baseUrl}/book/${book.slug}/${chapter.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: chapter.number === 1 ? 0.9 : 0.7,
      });
    }
  }

  return routes;
}
