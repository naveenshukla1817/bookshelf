---
title: "20. Accessibility"
order: 20
readTime: "4 min"
level: "Intermediate"
---

# Accessibility

Could you complete a purchase or navigate your own website right now if your mouse stopped working—using only `Tab`, `Enter`, `Space`, and `Escape`?

## The Mental Model: Build for Everyone From Day One

Web accessibility (`a11y`) is not an optional add-on—it helps blind screen-reader users, keyboard power users, people with temporary injuries, and even folks reading outdoors in bright sunlight. And **90% of accessibility comes free** just by choosing the right native HTML tags!

## The First Rule of ARIA

Never rebuild native interactive behavior on a `<div>` with `role="button"` if `<button>` already exists. Native `<button>` gives you Tab focus, `Enter`/`Space` activation, and disabled states automatically.

```html
<a href="#main-content" class="skip-link">Skip to main content</a>

<header>
  <button type="button" aria-expanded="false" aria-controls="chapters-nav">
    Chapters
  </button>
  <button type="button" aria-label="Search library">
    <svg aria-hidden="true" width="18" height="18"></svg>
  </button>
</header>

<main id="main-content">
  <div role="status" aria-live="polite">Filter updated: 12 results shown.</div>
</main>
```

- `aria-label`: Names an icon-only button that has no visible text.
- `aria-hidden="true"`: Hides decorative icons from screen readers so they don't announce gibberish.
- `aria-live="polite"`: Announces dynamic toast/status changes without interrupting what the user is currently reading.

```diagram
{
  "type": "tree",
  "title": "DOM Nodes vs. the Browser Accessibility Tree",
  "caption": "The browser transforms semantic DOM elements into Accessibility Tree roles and names, while pruning elements marked aria-hidden='true'.",
  "nodes": [
    { "id": "dom_root", "label": "DOM Tree", "sub": "HTML markup", "x": 120, "y": 35, "tone": "default" },
    { "id": "ax_root", "label": "A11y Tree", "sub": "Screen reader API", "x": 400, "y": 35, "tone": "emerald" },
    { "id": "dom_nav", "label": "<nav>", "sub": "landmark tag", "x": 120, "y": 115, "tone": "accent" },
    { "id": "ax_nav", "label": "navigation", "sub": "landmark role", "x": 400, "y": 115, "tone": "emerald" },
    { "id": "dom_btn", "label": "<button>", "sub": "Text: Save", "x": 120, "y": 195, "tone": "accent" },
    { "id": "ax_btn", "label": "button: Save", "sub": "focusable + name", "x": 400, "y": 195, "tone": "emerald" },
    { "id": "dom_svg", "label": "<svg aria-hidden>", "sub": "decorative icon", "x": 120, "y": 275, "tone": "rose" },
    { "id": "ax_skip", "label": "(Pruned)", "sub": "ignored by AT", "x": 400, "y": 275, "tone": "default" }
  ],
  "edges": [
    { "from": "dom_root", "to": "ax_root", "label": "maps", "directed": true, "tone": "accent" },
    { "from": "dom_nav", "to": "ax_nav", "label": "role", "directed": true, "tone": "accent" },
    { "from": "dom_btn", "to": "ax_btn", "label": "name", "directed": true, "tone": "accent" },
    { "from": "dom_svg", "to": "ax_skip", "label": "hide", "directed": true, "tone": "amber" }
  ]
}
```

## Built-in Accessible Widgets (`<details>` & `<dialog>`)

```html
<details>
  <summary>Do I need JavaScript for an accordion?</summary>
  <p>No—native details and summary elements handle keyboard and toggle state built in.</p>
</details>

<dialog id="confirm-box">
  <h2>Reset progress?</h2>
  <form method="dialog">
    <button value="cancel">Cancel</button>
    <button value="ok">Confirm</button>
  </form>
</dialog>
```

Opening `<dialog>` with `confirmBox.showModal()` automatically traps focus inside the modal and closes it when pressing `Escape`.

## Watch Out: Deleting Focus Outlines (`outline: none`)

Writing `*:focus { outline: none; }` makes your site completely unusable for keyboard users because they cannot see where they are! If you dislike the default ring, style `:focus-visible` with a crisp custom outline instead.

## Key Takeaways

- Prefer native semantic elements (`<button>`, `<a>`, `<details>`, `<dialog>`) over generic `<div>` tags patched with ARIA roles.
- Label icon-only buttons with `aria-label`, hide decorative SVGs with `aria-hidden="true"`, and announce dynamic updates with `aria-live="polite"`.
- `<dialog>` opened via `.showModal()` traps focus, dims the backdrop, and closes on `Escape` automatically.
- Never remove keyboard focus indicators globally (`outline: none`); customize `:focus-visible` instead.

## Related Chapters

- [Accessibility Part 2: WCAG & Testing](/book/html/accessibility-part-2)
- [Semantic Structure](/book/html/05-semantic-layout)
- [Modern HTML Elements](/book/html/modern-html-elements)

## Practice

1. Unplug/ignore your mouse for 2 minutes and navigate one of your pages using only `Tab`, `Shift+Tab`, `Enter`, and `Escape`.
2. Add a "Skip to content" link, `aria-label` on an icon button, and an `aria-live="polite"` status message.
3. Replace a custom `<div>` modal with `<dialog>` + `showModal()`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check three things during keyboard-only testing: every interactive control is reachable via `Tab`, a visible focus ring follows your location on every step, and there are no keyboard traps (you can `Escape` out of menus/modals and `Shift+Tab` backward cleanly).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<a href="#main-content" class="skip-link">Skip to main content</a>
<button type="button" aria-label="Close notification">
  <svg aria-hidden="true" width="16" height="16"></svg>
</button>
<main id="main-content" tabindex="-1">
  <p role="status" aria-live="polite">Saved 3 changes.</p>
</main>
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<button type="button" id="open-modal">Delete Item</button>
<dialog id="delete-dialog" aria-labelledby="dlg-title">
  <h2 id="dlg-title">Confirm deletion</h2>
  <form method="dialog">
    <button value="cancel">Cancel</button>
    <button value="confirm">Delete</button>
  </form>
</dialog>
<script>
  const dlg = document.getElementById("delete-dialog");
  document.getElementById("open-modal").addEventListener("click", () => dlg.showModal());
</script>
```

</details>
