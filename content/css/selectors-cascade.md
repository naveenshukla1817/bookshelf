---
title: "02. Selectors, Cascade & Specificity"
order: 2
readTime: "9 min"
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

## Practice

1. Score the specificity of `ul#menu li.active > a` vs `.menu .item.active a`.
2. Fix a broken `.btn-outline` override without using `!important` or `#id` selectors.
3. Style all external links (`a[href^="https"]`) with a distinct accent color.
