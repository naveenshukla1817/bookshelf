---
title: "13. Advanced Forms & Validation"
order: 13
readTime: "9 min"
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

## Practice

1. Create a booking form with `<input type="date" min="...">`, `required`, and a `pattern` for a 6-digit postal code.
2. Add a `<datalist>` suggesting 5 cities while still allowing custom entries.
3. Add a custom `setCustomValidity` check that ensures `"confirmPassword"` matches `"password"`.
