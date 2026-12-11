---
title: "21. Accessibility Part 2: WCAG, ARIA Errors & Testing"
order: 21
readTime: "10 min"
level: "Advanced"
---

# Accessibility Part 2: WCAG, ARIA Errors & Testing

If a form turns an input border red on invalid submission, how does a blind screen-reader user know which field failed—and what exact error message they need to fix?

## The Mental Model: WCAG POUR & Programmatic Relationships

Visual cues alone—like red borders, color-coded badges, or floating error text—fail assistive technologies unless they are wired **programmatically**. The **WCAG (Web Content Accessibility Guidelines)** organize every accessibility rule under four **POUR** principles:

| Principle | Meaning | Concrete HTML Check |
| :--- | :--- | :--- |
| **Perceivable** | Users can see or hear all content | `alt` text, captions (`<track>`), **4.5:1** contrast ratio |
| **Operable** | Every feature works via keyboard | Logical `Tab` order, visible focus rings, no keyboard traps |
| **Understandable** | Clear labels, errors, and predictability | `<label>` + `aria-describedby` error hints, `lang="en"` |
| **Robust** | Valid markup across browsers & AT | Valid semantic tags, proper ARIA states |

## Accessible Form Errors With `aria-invalid` & `aria-describedby`

When validation fails, set `aria-invalid="true"` on the input, connect it to the error message via `aria-describedby`, and use `role="alert"` (or `aria-live="polite"`) so screen readers announce the mistake immediately:

```html
<form id="signup" novalidate>
  <label for="email">Work Email</label>
  <input
    id="email"
    name="email"
    type="email"
    aria-required="true"
    aria-invalid="true"
    aria-describedby="email-hint email-err"
  />
  <p id="email-hint">We never share your email.</p>
  <p id="email-err" role="alert">Please enter a valid address like name@domain.com.</p>
  <button type="submit">Create Account</button>
</form>
```

## Focus Management & Color Contrast

- **Contrast Ratios**: Normal body text needs at least **4.5:1** contrast against its background (AA); large text (`18pt+` or `14pt+ bold`) needs **3:1**.
- **Focus Management**: When opening a custom panel or deleting an item from a list, call `element.focus()` on the newly active heading or next logical button so keyboard focus never drops back to `<body>`.

```js
// Move focus cleanly to the error summary banner after failed submit
const summary = document.getElementById("error-summary");
summary.tabIndex = -1;
summary.focus();
```

## Testing Workflow: axe DevTools & Screen Readers

Automated tools catch ~30–40% of issues fast; manual testing catches the rest:
1. Run **axe DevTools** (or Lighthouse Accessibility audit) to flag missing labels, low contrast, and invalid ARIA roles.
2. Unplug your mouse and press `Tab` / `Shift+Tab` / `Enter` / `Escape` across every interactive widget.
3. Test with **NVDA** (Windows), **VoiceOver** (`Cmd + F5` on macOS), or **Narrator** to hear how headings, landmarks, and form errors actually sound.

## Watch Out: Using `aria-label` or `role="button"` Instead of Native Elements

Never write `<div role="button" tabindex="0">Save</div>` when `<button type="button">Save</button>` exists. A `<div>` still lacks `Space`/`Enter` key activation, form submission behavior, and disabled states unless you re-implement them in JavaScript. First rule of ARIA: **use native HTML whenever possible**.

## Practice

1. Wire a form field with an instructional hint (`aria-describedby`) and a live error message (`aria-invalid="true"` + `role="alert"`) toggled via JavaScript on submit.
2. Install the **axe DevTools** browser extension and scan one of your previous pages, fixing every reported Critical or Serious issue.
3. Enable VoiceOver or NVDA and navigate a form using only the keyboard to verify every error message is spoken clearly.
