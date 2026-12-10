---
title: "13. Accessibility"
order: 13
readTime: "10 min"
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

## Practice

1. Unplug/ignore your mouse for 2 minutes and navigate one of your pages using only `Tab`, `Shift+Tab`, `Enter`, and `Escape`.
2. Add a "Skip to content" link, `aria-label` on an icon button, and an `aria-live="polite"` status message.
3. Replace a custom `<div>` modal with `<dialog>` + `showModal()`.
