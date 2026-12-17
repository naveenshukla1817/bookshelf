export interface TocItem {
  id: string;
  text: string;
}

export function cleanHeadingLabel(raw: string): string {
  return raw
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\\/g, "")
    .trim();
}

export function headingSlug(text: string): string {
  return cleanHeadingLabel(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

export function extractTocHeadings(markdownBody: string): TocItem[] {
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  let inFence = false;

  for (const line of markdownBody.split(/\r?\n/)) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^##\s+(.+)$/);
    if (!match) continue;
    const text = cleanHeadingLabel(match[1]);
    const base = headingSlug(match[1]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    items.push({ id, text });
  }

  return items;
}
