---
title: "10. Display & Positioning"
order: 10
readTime: "10 min"
level: "Intermediate"
---

# Display & Positioning

Why can an element with `z-index: 9999` STILL render behind a modal or header that only has `z-index: 20`?

## The Mental Model: Layers Inside Sealed Folders (Stacking Contexts)

`z-index` is NOT global across the whole page! Whenever an element gets `position: relative` + `z-index`, `opacity < 1`, or `transform`, it creates a sealed **stacking context** (a folder). Inside Folder `z-index: 1`, even `z-index: 99999` can never climb above Folder `z-index: 20`!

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

If any ancestor above a `position: sticky` sidebar or navbar has `overflow: hidden`, the sticky element stops sticking! Use `overflow-x: clip` instead of `overflow: hidden` when preventing horizontal scrollbars.

## Practice

1. Build a sticky sidebar (`position: sticky; top: 5rem`) beside a long scrollable article.
2. Place a `"NEW"` badge in the top-right corner of a card using `relative` + `absolute` + negative offset.
3. Deliberately trap a `z-index: 999` child inside a parent with `transform: scale(1)` (or `z-index: 1`) to observe stacking contexts firsthand.
