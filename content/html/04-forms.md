---
title: "12. Forms & Inputs"
order: 12
readTime: "10 min"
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

## Practice

1. Build a feedback form with `<fieldset>`, `<legend>`, email, rating (`1–5` number input), `<textarea>`, and a submit button.
2. Group three radio buttons (`Beginner`, `Intermediate`, `Advanced`) sharing the same `name="level"` so only one can be chosen.
3. Add proper `autocomplete` attributes (`name`, `email`) and test clicking each `<label>` text.
