---
title: "13. Advanced Forms & Validation"
order: 13
readTime: "4 min"
level: "Intermediate"
---

# Advanced Forms & Validation

How can you block invalid usernames, enforce password lengths, and show autocomplete dropdowns—all before writing a single line of JavaScript?

## The Mental Model: Client Validation Guides Users; Server Validation Protects Data

HTML5 constraint validation gives users instant feedback on typos (`required`, `minlength`, `pattern`) with zero JS. Just remember: attackers can bypass browser HTML in DevTools, so your backend server **must always re-validate** everything too!

```html
<form id="signup">
  <label for="handle">Username (3–16 letters or numbers)</label>
  <input
    id="handle"
    name="handle"
    type="text"
    required
    minlength="3"
    maxlength="16"
    pattern="[A-Za-z0-9_]+"
    title="Use only letters, numbers, and underscores."
  />

  <label for="fav-lang">Language</label>
  <input id="fav-lang" name="lang" list="lang-options" />
  <datalist id="lang-options">
    <option value="Python"></option>
    <option value="JavaScript"></option>
    <option value="C++"></option>
  </datalist>

  <button type="submit">Save</button>
</form>
```

## Pairing With CSS `:valid` / `:invalid` & Custom JS Messages

Use `:user-invalid` (modern CSS) instead of `:invalid` so fields don't turn angry red before the user has even typed anything!

```html
<script>
  const input = document.getElementById("handle");
  input.addEventListener("input", () => {
    input.setCustomValidity(
      input.value.toLowerCase() === "admin" ? "That username is reserved." : ""
    );
  });
</script>
```

## File Uploads & `enctype`

When a form includes `<input type="file" accept="image/png,image/jpeg" multiple />`, you **must** set `method="post" enctype="multipart/form-data"` on `<form>`, otherwise only the filename string gets sent!

## Watch Out: `<button>` Default Type Inside Forms

Inside a `<form>`, a bare `<button>Cancel</button>` defaults to `type="submit"`! Always write `<button type="button">` for non-submitting buttons so clicking "Cancel" or "Show Password" doesn't accidentally submit the form.

## Key Takeaways

- Built-in constraint attributes (`required`, `minlength`, `maxlength`, `min`, `max`, `pattern`) validate user input natively before JavaScript even runs.
- Use `<datalist>` for autocomplete suggestions that still allow custom user input, and `:user-invalid` in CSS to avoid flagging untouched fields.
- File upload forms require `method="post"` and `enctype="multipart/form-data"` or only the filename is transmitted.
- Always treat client-side validation as UX guidance only—re-validate and sanitize all payloads on the server.

## Related Chapters

- [Forms & Inputs](/book/html/04-forms)
- [Form Controls Complete](/book/html/form-controls-complete)
- [Input Validation & Sanitization](/book/rest-apis/05-validation-sanitization)

## Practice

1. Create a booking form with `<input type="date" min="...">`, `required`, and a `pattern` for a 6-digit postal code.
2. Add a `<datalist>` suggesting 5 cities while still allowing custom entries.
3. Add a custom `setCustomValidity` check that ensures `"confirmPassword"` matches `"password"`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<form action="/book" method="post">
  <label for="checkin">Check-in date</label>
  <input id="checkin" name="checkin" type="date" min="2026-01-01" required />

  <label for="postal">6-digit postal code</label>
  <input
    id="postal"
    name="postal"
    type="text"
    inputmode="numeric"
    pattern="\d{6}"
    title="Enter exactly 6 digits"
    required
  />
  <button type="submit">Book Now</button>
</form>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<label for="city">City</label>
<input id="city" name="city" list="city-suggestions" />
<datalist id="city-suggestions">
  <option value="Bengaluru"></option>
  <option value="London"></option>
  <option value="Tokyo"></option>
  <option value="Toronto"></option>
  <option value="Berlin"></option>
</datalist>
```

Matching `list="city-suggestions"` to `<datalist id="city-suggestions">` offers dropdown hints without restricting free-text input.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<script>
  const pw = document.getElementById("password");
  const confirmPw = document.getElementById("confirmPassword");

  function syncMatch() {
    confirmPw.setCustomValidity(
      confirmPw.value !== pw.value ? "Passwords must match." : ""
    );
  }
  pw.addEventListener("input", syncMatch);
  confirmPw.addEventListener("input", syncMatch);
</script>
```

Clearing the message back to `""` when they match is essential so the form becomes submittable again.

</details>
