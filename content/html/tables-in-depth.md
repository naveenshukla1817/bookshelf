---
title: "09. Tables in Depth"
order: 9
readTime: "4 min"
level: "Beginner"
---

# Tables in Depth

How can a single invoice cell stretch across three columns, a schedule block span two hours vertically, and a 12-column financial report stay usable on a narrow phone screen?

## The Mental Model: Merging Cells & Structuring Columns

Basic tables use uniform rows and columns, but real-world data—timetables, invoices, and comparison matrices—needs cells that span multiple tracks, summary footers, and column-level styling. HTML handles this declaratively without fragile CSS hacks.

## Spanning Cells (`colspan` & `rowspan`) and `<tfoot>`

- `colspan="N"` merges a cell horizontally across `N` columns.
- `rowspan="N"` merges a cell vertically across `N` rows (remember to omit the overlapping `<td>` in subsequent rows).
- `<tfoot>` groups summary totals cleanly alongside `<thead>` and `<tbody>`.

## Styling Entire Columns With `<colgroup>` & `<col>`

Instead of adding a class to every single `<td>` in column 3, declare `<colgroup>` right after `<caption>` to target whole columns at once:

```html
<div class="table-scroll" role="region" aria-labelledby="inv-cap" tabindex="0">
  <table>
    <caption id="inv-cap">Q1 Cloud Hosting Invoice</caption>
    <colgroup>
      <col span="2" />
      <col class="col-highlight" />
      <col class="col-amount" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Service</th>
        <th scope="col">Plan</th>
        <th scope="col">Usage</th>
        <th scope="col">Cost</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row" rowspan="2">Compute</th>
        <td>API Workers</td>
        <td>120 hrs</td>
        <td>$24.00</td>
      </tr>
      <tr>
        <!-- First column is occupied by rowspan="2" above -->
        <td>Background Jobs</td>
        <td>40 hrs</td>
        <td>$8.00</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <th scope="row" colspan="3">Total Due</th>
        <td>$32.00</td>
      </tr>
    </tfoot>
  </table>
</div>
```

## Making Wide Tables Responsive & Accessible

Wide tables overflow mobile viewports and break page scrolling. Wrap the `<table>` in a focusable scroll container (`tabindex="0"`, `role="region"`, and `aria-labelledby` pointing to the `<caption>`) with CSS `overflow-x: auto`. Keyboard users can then tab into the region and scroll horizontally with arrow keys.

## Watch Out: Miscounting Cells After `rowspan` or `colspan`

If row 1 uses `rowspan="2"` in column 1, row 2 already has column 1 filled—if you still write 4 `<td>` elements in row 2, the extra cell shifts right and corrupts the grid alignment. Always verify every row's effective column count equals the header total.

## Key Takeaways

- Use `colspan="N"` and `rowspan="N"` to merge cells across columns or rows, omitting overlapped `<td>` cells in subsequent rows.
- Group summary rows in `<tfoot>` and style entire vertical tracks declaratively with `<colgroup>` and `<col>`.
- Wrap wide tables in a focusable scroll region (`role="region"`, `tabindex="0"`, `aria-labelledby`, `overflow-x: auto`) so keyboard and mobile users can pan horizontally.

## Related Chapters

- [Lists & Tables](/book/html/03-lists-tables)
- [Accessibility Foundations](/book/html/10-accessibility)
- [CSS Layout](/book/css/02-layout)

## Practice

1. Build a weekly class timetable where "Lunch Break" spans all 5 weekday columns using `colspan="5"`, and a 2-hour lab uses `rowspan="2"`.
2. Add a `<tfoot>` row summarizing total weekly study hours across columns.
3. Wrap a 6-column comparison table in a `<div role="region" tabindex="0" aria-labelledby="...">` container and verify keyboard scrolling works on a narrow viewport.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```html
<table>
  <thead>
    <tr><th scope="col">Time</th><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">10:00</th><td rowspan="2">Systems Lab</td><td>Math</td><td>HTML</td><td>CSS</td><td>JS</td></tr>
    <tr><th scope="row">11:00</th><td>Physics</td><td>HTML</td><td>CSS</td><td>JS</td></tr>
    <tr><th scope="row">12:00</th><td colspan="5">Lunch Break</td></tr>
  </tbody>
</table>
```

Notice row `11:00` omits Monday's `<td>` because `rowspan="2"` already occupies it.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```html
<tfoot>
  <tr>
    <th scope="row" colspan="5">Total Weekly Study Hours</th>
    <td>24 hrs</td>
  </tr>
</tfoot>
```

Place `<tfoot>` inside `<table>` after `<tbody>` so screen readers and styling hooks treat it as the table summary footer.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```html
<div role="region" aria-labelledby="cmp-cap" tabindex="0" style="overflow-x: auto;">
  <table>
    <caption id="cmp-cap">Framework Comparison</caption>
    <!-- 6 columns -->
  </table>
</div>
```

Adding `tabindex="0"` lets keyboard users tab directly into the scrollable wrapper and press the Left/Right arrow keys on narrow viewports.

</details>
