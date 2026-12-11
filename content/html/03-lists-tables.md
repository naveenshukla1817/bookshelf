---
title: "08. Lists & Tables"
order: 8
readTime: "8 min"
level: "Beginner"
---

# Lists & Tables

Why is `<table border="1">` fine for a timetable or pricing comparison—yet considered a serious error when used to build an entire website's sidebar layout?

## The Mental Model: Sequence vs. Two-Dimensional Grid of Data

Use **lists** (`<ul>`, `<ol>`, `<dl>`) whenever items belong to a sequence, menu, or key-value glossary. Use **tables** (`<table>`) strictly for genuine tabular data with rows and columns—never for page layout (CSS Grid/Flexbox handle layout).

## Three Kinds of Lists

```html
<!-- Unordered list: bullet points / nav menus -->
<ul>
  <li>Python</li>
  <li>HTML5</li>
</ul>

<!-- Ordered list: steps where sequence matters -->
<ol start="1">
  <li>Write HTML</li>
  <li>Add CSS</li>
  <li>Wire JavaScript</li>
</ol>

<!-- Description list: term + definition pairs -->
<dl>
  <dt>DOM</dt>
  <dd>The browser's live tree representation of an HTML document.</dd>
</dl>
```

## Accessible Data Tables

Group header rows inside `<thead>`, body rows inside `<tbody>`, and mark header cells with `<th scope="col">` or `<th scope="row">` so screen readers announce column names automatically as users move across cells.

```html
<table>
  <caption>Course Track Summary</caption>
  <thead>
    <tr>
      <th scope="col">Book</th>
      <th scope="col">Chapters</th>
      <th scope="col">Focus</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Python</th>
      <td>12</td>
      <td>Core logic &amp; automation</td>
    </tr>
    <tr>
      <th scope="row">HTML5</th>
      <td>18</td>
      <td>Structure &amp; web APIs</td>
    </tr>
  </tbody>
</table>
```

## Watch Out: Nesting `<li>` Incorrectly

In nested lists, the inner `<ul>` or `<ol>` **must live inside the parent `<li>`**, never directly between two `<li>` tags (`<ul><li>A<ul>...</ul></li></ul>`).

## Practice

1. Create a nested ordered checklist for deploying a site (Build → Test → Deploy, with two sub-steps under Test).
2. Build a 4-column comparison table using `<caption>`, `<thead>`, `<tbody>`, and `<th scope="col">`.
3. Create a `<dl>` glossary defining 3 HTML terms (`Element`, `Attribute`, `Semantic`).
