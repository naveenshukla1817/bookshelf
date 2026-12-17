import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://codeshelf-library.vercel.app";

export const viewport: Viewport = {
  themeColor: "#0e0e10",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CodeShelf — Structured Programming Bookshelf",
    template: "%s | CodeShelf",
  },
  description:
    "A structured 14-book programming library covering Git, Python, HTML5, CSS3, JavaScript, TypeScript, React, SQL, REST APIs, Linux, C, Java, C++, and DSA from first principles to advanced mastery.",
  keywords: [
    "programming books",
    "developer bookshelf",
    "learn python",
    "learn typescript",
    "learn react",
    "data structures and algorithms",
    "sql tutorial",
    "linux command line",
  ],
  openGraph: {
    type: "website",
    siteName: "CodeShelf",
    title: "CodeShelf — Structured Programming Bookshelf",
    description:
      "14 structured developer books with 334 chapters, visual diagrams, KaTeX math, and expandable practice solutions.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CodeShelf — Structured Programming Bookshelf",
    description:
      "14 structured developer books from first principles to advanced mastery.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
