---
title: "11. Form Controls Complete"
order: 11
readTime: "9 min"
level: "Intermediate"
---

# Form Controls Complete

When should a form send data using `GET` instead of `POST`—and how do you collect multi-line notes, color swatches, file uploads, and live slider values using pure HTML controls?

## The Mental Model: Every Data Type Has a Native Control

Beginners often reach for `<input type="text">` for everything, forcing users to type dates, numbers, or long paragraphs manually. HTML5 provides dedicated controls that bring native mobile keyboards, OS pickers, and built-in accessibility out of the box.

## `GET` vs `POST`: Choosing the Form Method

| Method | Where Data Goes | Best Used For |
| :--- | :--- | :--- |
| `method="get"` | Appended to URL (`?q=html&sort=new`) | Search boxes, filters, shareable/bookmarkable queries |
| `method="post"` | Inside the HTTP request body (hidden from URL) | Logins, signups, payments, file uploads (`enctype="multipart/form-data"`) |

## Grouping Choices & Multi-Line Controls

- **Radio buttons** (`type="radio"`): Mutually exclusive choices—every option in the group must share the **same `name`** attribute.
- **Checkboxes** (`type="checkbox"`): Independent toggles or multi-select lists. Wrap related radios/checkboxes in `<fieldset>` + `<legend>`.
- **`<textarea>`**: Multi-line text input (unlike `<input>`, its default value goes *between* `<textarea>...</textarea>`).
- **`<select multiple>`**: Lets users pick multiple options using `Ctrl`/`Cmd` + Click (group options with `<optgroup>`).

## Specialized Inputs & Live Output Elements

HTML also includes pickers (`range`, `color`, `date`, `file`, `hidden`) plus feedback elements (`<progress>`, `<meter>`, `<output>`):

```html
<form action="/upload" method="post" enctype="multipart/form-data">
  <input type="hidden" name="project_id" value="42" />

  <fieldset>
    <legend>Preferred Track</legend>
    <label><input type="radio" name="track" value="frontend" checked /> Frontend</label>
    <label><input type="radio" name="track" value="systems" /> Systems</label>
  </fieldset>

  <label for="skills">Skills (hold Ctrl/Cmd for multiple)</label>
  <select id="skills" name="skills" multiple size="3">
    <option value="html" selected>HTML5</option>
    <option value="css">CSS3</option>
    <option value="js">JavaScript</option>
  </select>

  <label for="volume">Slider Value: <output name="volOut" for="volume">75</output></label>
  <input id="volume" name="volume" type="range" min="0" max="100" value="75"
         oninput="volOut.value = this.value" />

  <label for="accent">Brand Color</label>
  <input id="accent" name="accent" type="color" value="#2563eb" />

  <label for="due">Launch Date</label>
  <input id="due" name="due" type="date" />

  <label for="avatar">Portfolio PDF</label>
  <input id="avatar" name="avatar" type="file" accept=".pdf" />

  <label for="bio">Project Notes</label>
  <textarea id="bio" name="bio" rows="3" placeholder="Brief summary..."></textarea>

  <p>Storage Used: <meter value="0.7" min="0" max="1" high="0.8">70%</meter></p>
  <p>Upload Progress: <progress value="60" max="100">60%</progress></p>

  <button type="submit">Save Project</button>
</form>
```

## Watch Out: Missing `enctype="multipart/form-data"` on File Uploads

If a form contains `<input type="file">`, standard `method="post"` only sends the filename string—not the actual file bytes—unless you add `enctype="multipart/form-data"` on the `<form>` tag!

## Practice

1. Create a search form using `method="get"` and inspect the query string added to the browser URL bar on submit.
2. Build a settings form with a radio group inside `<fieldset>`, a `<input type="range">` wired to an `<output>` element, and a `<input type="color">` picker.
3. Add a `<meter>` for password strength or disk quota and a `<progress>` bar for step completion.
