---
title: "12. Forms & Inputs"
order: 12
readTime: "4 min"
level: "Intermediate"
---

# Forms & Inputs

Why does tapping a checkbox label text like "Remember me" toggle the box on polished websites—while on amateur forms you have to aim directly at the tiny 14px square?

## The Mental Model: Forms Are Structured Conversations

A `<form>` collects user answers and packages them as `name=value` pairs when submitted. Connecting `<label for="id">` to every input expands the clickable hit area *and* tells screen readers what the field asks for.

```html
<form action="/register" method="post">
  <fieldset>
    <legend>Account Details</legend>

    <label for="full-name">Full name</label>
    <input id="full-name" name="fullName" type="text" autocomplete="name" required />

    <label for="user-email">Email</label>
    <input id="user-email" name="email" type="email" autocomplete="email" placeholder="asha@example.com" required />

    <label for="user-track">Primary track</label>
    <select id="user-track" name="track">
      <option value="web">Web Development</option>
      <option value="systems">Systems (C / C++)</option>
    </select>

    <label>
      <input type="checkbox" name="newsletter" value="yes" />
      Send weekly study tips
    </label>
  </fieldset>

  <button type="submit">Create Account</button>
</form>
```

## Choosing the Right Input Type

```diagram
{
  "type": "flow",
  "title": "HTML Form Submission Lifecycle",
  "caption": "When a user submits a form, the browser validates constraints, serializes named controls into an HTTP GET query string or POST body, and renders the server response.",
  "nodes": [
    { "label": "User Fills Form", "sub": "Controls with name=", "tone": "default" },
    { "label": "Submit Event", "sub": "Constraint validation", "tone": "amber" },
    { "label": "HTTP Request", "sub": "GET query or POST body", "tone": "accent" },
    { "label": "Server Response", "sub": "200 OK or 303 redirect", "tone": "emerald" }
  ],
  "edges": ["submit", "encode", "process"]
}
```

| `type` | Mobile Keyboard & Built-in Bonus |
| :--- | :--- |
| `email` | Shows `@` key + validates email structure |
| `tel` | Opens numeric phone keypad |
| `url` | Includes `.com` / `/` helpers |
| `number` | Numeric input with `min`, `max`, `step` |
| `password` | Masks characters (`autocomplete="current-password"` or `"new-password"`) |
| `search` | Adds quick clear button (`×`) in most browsers |

## Watch Out: Missing `name` Attribute or Misusing `placeholder`

1. If an `<input>` has no `name="..."` attribute, **its value is silently omitted** when the form submits!
2. Never use `placeholder` as a replacement for `<label>`—placeholders vanish the instant the user starts typing and have poor color contrast.

## Key Takeaways

- Always pair every form control with an explicit `<label for="...">` so clicking the label focuses the input and screen readers announce it.
- An input without a `name` attribute is omitted completely from the submitted HTTP payload.
- Choose specialized input types (`email`, `tel`, `url`, `number`, `search`) and `autocomplete` hints to unlock better mobile keyboards and autofill.
- Group related controls with `<fieldset>` and `<legend>`, and never use `placeholder` as a substitute for `<label>`.

## Related Chapters

- [Form Controls Complete](/book/html/form-controls-complete)
- [Form Validation & Uploads](/book/html/09-form-validation)
- [HTTP & Web Foundations](/book/rest-apis/01-http-web-foundations)

## Practice

1. Build a feedback form with `<fieldset>`, `<legend>`, email, rating (`1–5` number input), `<textarea>`, and a submit button.
2. Group three radio buttons (`Beginner`, `Intermediate`, `Advanced`) sharing the same `name="level"` so only one can be chosen.
3. Add proper `autocomplete` attributes (`name`, `email`) and test clicking each `<label>` text.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<form action="/feedback" method="post">
  <fieldset>
    <legend>Course Feedback</legend>

    <label for="fb-email">Email</label>
    <input id="fb-email" name="email" type="email" autocomplete="email" required />

    <label for="fb-rating">Rating (1–5)</label>
    <input id="fb-rating" name="rating" type="number" min="1" max="5" required />

    <label for="fb-comments">Comments</label>
    <textarea id="fb-comments" name="comments" rows="4"></textarea>
  </fieldset>
  <button type="submit">Send Feedback</button>
</form>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<fieldset>
  <legend>Experience Level</legend>
  <label><input type="radio" name="level" value="beginner" required /> Beginner</label>
  <label><input type="radio" name="level" value="intermediate" /> Intermediate</label>
  <label><input type="radio" name="level" value="advanced" /> Advanced</label>
</fieldset>
```

Sharing `name="level"` makes the browser enforce single-choice selection across the group.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Adding `autocomplete="name"` and `autocomplete="email"` lets password managers and browsers autofill accurately. Clicking any `<label>` text moves focus directly into its linked control (and toggles radios/checkboxes), expanding the tap target.

</details>
