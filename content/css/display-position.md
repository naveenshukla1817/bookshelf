---
title: "10. Display & Positioning"
order: 10
readTime: "3 min"
level: "Intermediate"
---

# Display & Positioning

Why can an element with `z-index: 9999` STILL render behind a modal or header that only has `z-index: 20`?

## The Mental Model: Layers Inside Sealed Folders (Stacking Contexts)

`z-index` is NOT global across the whole page! Whenever an element gets `position: relative` + `z-index`, `opacity < 1`, or `transform`, it creates a sealed **stacking context** (a folder). Inside Folder `z-index: 1`, even `z-index: 99999` can never climb above Folder `z-index: 20`!

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Stacking Context Layers",
  "caption": "z-index values only compete inside their parent stacking context; a z-index: 999 tooltip inside a transformed or z-index: 1 card stays trapped below an external z-index: 20 header.",
  "items": [
    { "label": "Root Stacking Ctx", "sub": "<html> background", "tone": "default" },
    { "label": "Card (transform)", "sub": "new z-index: 1 ctx", "tone": "amber" },
    { "label": "Tooltip (z: 999)", "sub": "trapped in Card", "tone": "rose" },
    { "label": "Content Layer", "sub": "text & inline boxes", "tone": "accent" }
  ]
}
```

## Display Modes & Positioning Values

- `display: block | inline | inline-block | none` (`inline-block` sits inline *and* respects `width`/`height` + vertical padding!).
- `position: relative`: stays in flow, acts as anchor for `absolute` children.
- `position: absolute`: removed from flow, positioned relative to nearest non-`static` ancestor.
- `position: fixed`: pinned to the viewport.
- `position: sticky`: scrolls normally until reaching `top: 0`, then sticks inside its parent.

```css
.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
}

.avatar-wrap {
  position: relative;
  display: inline-block;
}

.online-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #22c55e;
}

.modal-overlay {
  position: fixed;
  inset: 0;           /* shorthand for top/right/bottom/left: 0 */
  z-index: 50;
}
```

## Watch Out: `overflow: hidden` Breaks `position: sticky`!

If any ancestor above a `position: sticky` sidebar or navbar has `overflow: hidden`, the sticky element stops sticking! Use `overflow-x: clip` instead of `overflow-x: hidden` when preventing horizontal scrollbars.

## Key Takeaways

- `position: relative` keeps an element in flow while creating an anchor for `position: absolute` children.
- `position: fixed` pins to the viewport (unless trapped by an ancestor `transform` or `filter`), and `position: sticky` pins inside its scrolling ancestor at a threshold like `top: 0`.
- `z-index` only orders siblings within the same **stacking context**; properties like `opacity < 1`, `transform`, or `position` + `z-index` seal off a new context.
- Prefer `overflow-x: clip` over `overflow: hidden` on page wrappers so `position: sticky` headers and sidebars keep working.

## Related Chapters

- [Normal Flow, Float & Overflow](/book/css/normal-flow-float-overflow)
- [Transforms & Filters](/book/css/transforms-effects)
- [Flexbox & Grid](/book/css/02-layout)

## Practice

1. Build a sticky sidebar (`position: sticky; top: 5rem`) beside a long scrollable article.
2. Place a `"NEW"` badge in the top-right corner of a card using `relative` + `absolute` + negative offset.
3. Deliberately trap a `z-index: 999` child inside a parent with `transform: scale(1)` (or `z-index: 1`) to observe stacking contexts firsthand.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

When using Grid next to a sticky sidebar, set `align-items: start` so the sidebar doesn't stretch to the full article height (if it stretches, it has no room to stick!):

```css
.article-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 2rem;
  align-items: start;
}

.sidebar {
  position: sticky;
  top: 5rem;
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Make `.card` `position: relative` so `.badge-new` offsets from the card's padding edge rather than the document body:

```css
.card { position: relative; }

.badge-new {
  position: absolute;
  top: -10px;
  right: -10px;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: #3b82f6;
  color: #fff;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Give `.card-a` `position: relative; z-index: 1;` (or `transform: scale(1)`), and place `.card-b` with `position: relative; z-index: 2;` below it. Even with `.tooltip { position: absolute; z-index: 999; }` inside `.card-a`, `.card-b` still paints on top of `.tooltip` because `.card-a`'s stacking context (`z-index: 1`) loses to `.card-b` (`z-index: 2`).

</details>
