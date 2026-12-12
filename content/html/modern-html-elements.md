---
title: "14. Modern HTML Elements"
order: 14
readTime: "4 min"
level: "Intermediate"
---

# Modern HTML Elements

How can you build tooltips, dropdown menus, modal dialogs, and exclusive accordions that handle `Escape`-key closing, backdrop layers, and focus trapping—with almost zero JavaScript?

## The Mental Model: Native Top Layer & Built-In State

For years, developers wrote hundreds of lines of JavaScript and `z-index: 99999` hacks for popovers, modals, and accordions. Modern HTML ships native APIs that place overlays in the browser's **Top Layer** (always above page content) and manage accessibility states automatically.

## The `popover` API (`popovertarget`)

Add `popover` to any container and connect a `<button popovertarget="id">`—clicking toggles it open, and clicking outside or pressing `Escape` closes it automatically without a single line of JS:

```html
<button popovertarget="help-tip">Show Keyboard Tip</button>

<div id="help-tip" popover>
  <p>Press <kbd>Esc</kbd> or click anywhere outside to dismiss me.</p>
</div>
```

Use `popover="manual"` if you want explicit close buttons instead of light-dismiss behavior.

## `<dialog>`: Modal vs. Non-Modal in Depth

`<dialog>` supports two distinct modes via JavaScript:

| Method | Backdrop (`::backdrop`) | Background Page Interaction | Typical Use |
| :--- | :--- | :--- | :--- |
| `dialog.show()` | No backdrop | User can still click behind it | Floating toolbars, toast panels |
| `dialog.showModal()` | Yes, dims page | Background is automatically **`inert`** | Confirmations, login modals |

```html
<button id="open-modal">Delete Account</button>

<dialog id="confirm-dialog" aria-labelledby="dlg-title">
  <h2 id="dlg-title">Confirm Deletion</h2>
  <p>This action cannot be undone.</p>
  <form method="dialog">
    <button value="cancel">Cancel</button>
    <button value="confirm">Confirm</button>
  </form>
</dialog>

<script>
  const dlg = document.getElementById("confirm-dialog");
  document.getElementById("open-modal").onclick = () => dlg.showModal();
  dlg.addEventListener("close", () => console.log("Choice:", dlg.returnValue));
</script>
```

Notice `<form method="dialog">`—submitting any button inside it closes the dialog and sets `dialog.returnValue` automatically!

## Exclusive Accordions, `inert`, and `contenteditable`

- **Exclusive Accordions (`<details name="...">`)**: Give multiple `<details>` elements the same `name="faq"` attribute, and opening one automatically closes the others—like native radio buttons for accordions!
- **`inert`**: Boolean attribute that makes an entire subtree untabbable, unclickable, and hidden from screen readers—ideal for background drawers or locked panels.
- **`contenteditable="true"`**: Turns any HTML element into a live rich-text editor directly in the browser.

```html
<details name="faq" open>
  <summary>Do exclusive accordions need JavaScript?</summary>
  <p>No—sharing the same name attribute handles it natively.</p>
</details>
<details name="faq">
  <summary>Can users edit inline notes?</summary>
  <p contenteditable="true">Click here and type to edit this sentence live.</p>
</details>
```

## Watch Out: Calling `dialog.show()` When You Needed `showModal()`

Calling `dialog.show()` opens a non-modal dialog—screen-reader users can still tab into background links, and `::backdrop` will not render. Whenever a dialog demands a decision or blocks background actions, always call `dialog.showModal()`.

## Key Takeaways

- The `popover` + `popovertarget` API delivers light-dismiss tooltips and menus in the browser's **Top Layer** with zero JavaScript.
- Use `dialog.showModal()` (not `dialog.show()`) for modal dialogs so background content becomes `inert` and `::backdrop` renders automatically.
- `<form method="dialog">` closes its enclosing `<dialog>` on submit and stores the clicked button's `value` in `dialog.returnValue`.
- Sharing a `name` across `<details name="faq">` creates native exclusive accordions, while `inert` disables focus and clicks across inactive subtrees.

## Related Chapters

- [Accessibility Foundations](/book/html/10-accessibility)
- [Accessibility Part 2: WCAG & Testing](/book/html/accessibility-part-2)
- [Scripts & Templates](/book/html/scripts-templates)

## Practice

1. Create a native help menu using `<button popovertarget="...">` and `<div popover>` with zero JavaScript.
2. Build a `<dialog>` confirmation modal opened via `showModal()` containing a `<form method="dialog">` with Cancel and Confirm buttons.
3. Build a 3-item FAQ using `<details name="faq">` so only one answer stays open at a time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<button popovertarget="shortcuts-menu">Keyboard Shortcuts</button>
<div id="shortcuts-menu" popover>
  <p><kbd>?</kbd> Open help &middot; <kbd>Esc</kbd> Close</p>
</div>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<button id="open-dlg" type="button">Reset Progress</button>
<dialog id="reset-dlg" aria-labelledby="reset-title">
  <h2 id="reset-title">Reset all progress?</h2>
  <form method="dialog">
    <button value="cancel">Cancel</button>
    <button value="confirm">Confirm</button>
  </form>
</dialog>
<script>
  const dlg = document.getElementById("reset-dlg");
  document.getElementById("open-dlg").addEventListener("click", () => dlg.showModal());
</script>
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<details name="faq" open>
  <summary>Is HTML5 free?</summary>
  <p>Yes, it is an open web standard.</p>
</details>
<details name="faq">
  <summary>Do I need a build step?</summary>
  <p>No, browsers parse HTML directly.</p>
</details>
<details name="faq">
  <summary>Does it work offline?</summary>
  <p>Yes, when paired with a Service Worker.</p>
</details>
```

</details>
