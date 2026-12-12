---
title: "03. Selectors, Cascade & Specificity"
order: 3
readTime: "4 min"
level: "Beginner"
---

# Selectors, Cascade & Specificity

Why did your `.btn-danger { background: red; }` rule get completely ignored even though you put it at the very bottom of your CSS file?

## The Mental Model: CSS Resolves Conflicts Like a Courtroom

When two CSS rules disagree on the same property, the browser does **not** just pick the last line—it runs a strict tie-breaker called **The Cascade**:
1. **Importance & Origin** (`!important` overrides normal rules)
2. **Cascade Layers** (`@layer` order)
3. **Specificity Score** (how targeted the selector is)
4. **Source Order** (last rule wins *only when specificity ties*)

```diagram
{
  "type": "flow",
  "title": "Cascade, Specificity & Inheritance Resolution",
  "caption": "CSS evaluates Origin/Importance, then @layer rank, Specificity (ID, Class, Element), and Source Order—falling back to parent Inheritance if no rule matches.",
  "nodes": [
    { "label": "1. Origin / !imp", "sub": "author vs UA rules", "tone": "rose" },
    { "label": "2. @layer Rank", "sub": "cascade layer order", "tone": "amber" },
    { "label": "3. Specificity", "sub": "(ID, Class, Elem)", "tone": "accent" },
    { "label": "4. Source Order", "sub": "last match wins", "tone": "default" },
    { "label": "5. Inheritance", "sub": "fallback from parent", "tone": "emerald" }
  ],
  "edges": ["tie?", "tie?", "tie?", "none?"]
}
```

## Calculating Specificity `(ID, Class, Element)`

Compare scores left-to-right like three-digit versions:

| Selector | IDs | Classes / Attrs / Pseudo-classes | Elements / Pseudo-elements | Score |
| :--- | :---: | :---: | :---: | :--- |
| `p` | 0 | 0 | 1 | `(0, 0, 1)` |
| `.btn` | 0 | 1 | 0 | `(0, 1, 0)` |
| `nav .btn:hover` | 0 | 2 | 1 | `(0, 2, 1)` |
| `#header .btn` | 1 | 1 | 0 | `(1, 1, 0)` |

A single ID `(1, 0, 0)` beats **any number of classes** `(0, 99, 0)`! That is why `.btn-danger` loses to `#header .btn` regardless of file order.

```css
/* Good: keep specificity flat with single classes */
.btn { background: #2563eb; color: #fff; }
.btn-danger { background: #dc2626; }  /* ties (0,1,0) -> last rule wins! */

/* Attribute selectors match exact or partial values */
a[target="_blank"]::after { content: " ↗"; }
input[type="email"] { border-color: #3b82f6; }
```

## Inheritance: What Passes Down Automatically?

Typography properties (`color`, `font-family`, `line-height`) inherit from parent to child; box properties (`border`, `padding`, `margin`, `background`) do **not**.

## Watch Out: The `!important` Arms Race

Using `!important` to force a fix creates an escalating war where every future override needs `!important` too. Fix the selector's specificity instead—and reserve `!important` strictly for utility classes or `prefers-reduced-motion` accessibility overrides.

## Key Takeaways

- The Cascade resolves conflicting declarations in strict order: **Origin & `!important` → `@layer` → Specificity `(ID, Class, Element)` → Source Order**.
- A single ID selector `(1, 0, 0)` outranks any number of stacked classes `(0, 99, 0)` regardless of stylesheet position.
- Keeping selectors flat with reusable classes (`(0, 1, 0)`) lets predictable source-order overrides work without `!important`.
- Properties with no matching rule fall back to **inheritance** (for typography) or their CSS **initial** value (for box properties).

## Related Chapters

- [Syntax, Shorthands & Inheritance](/book/css/00-syntax-shorthands-inheritance)
- [Advanced Selectors](/book/css/advanced-selectors)
- [CSS Architecture & Tooling](/book/css/architecture-tooling)

## Practice

1. Score the specificity of `ul#menu li.active > a` vs `.menu .item.active a`.
2. Fix a broken `.btn-outline` override without using `!important` or `#id` selectors.
3. Style all external links (`a[href^="https"]`) with a distinct accent color.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Count `(IDs, Classes/Attrs/Pseudo-classes, Elements/Pseudo-elements)` for each selector:
- `ul#menu li.active > a` has 1 ID (`#menu`), 1 class (`.active`), and 3 elements (`ul`, `li`, `a`) → **`(1, 1, 3)`**.
- `.menu .item.active a` has 0 IDs, 3 classes (`.menu`, `.item`, `.active`), and 1 element (`a`) → **`(0, 3, 1)`**.

Because `1 > 0` in the ID column, `ul#menu li.active > a` wins decisively.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

If `.btn-outline` is losing to a more specific rule like `.toolbar .btn`, either match/flatten the base rule to `.btn` `(0, 1, 0)` and place `.btn-outline` after it, or wrap defaults in `@layer components`:

```css
.btn { background: #2563eb; color: #fff; border: 1px solid transparent; }
.btn-outline { background: transparent; border-color: #3f3f46; color: #f4f4f5; }
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Use the "starts-with" attribute selector `^=` to match HTTPS URLs without adding manual classes in HTML:

```css
a[href^="https"] {
  color: #60a5fa;
  text-underline-offset: 3px;
}

a[href^="https"]::after {
  content: " ↗";
}
```

</details>
