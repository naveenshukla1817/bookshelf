---
title: "01. Setup & How JavaScript Runs"
order: 1
readTime: "5 min"
level: "Beginner"
---

# Setup & How JavaScript Runs

Why can putting a `<script>` tag in `<head>` make your page appear blank—and how can the exact same JavaScript language run both inside a web browser and directly on your terminal?

## The Mental Model: Engines Inside Two Host Environments

JavaScript is executed by an **engine** (such as V8 in Chrome and Node.js, or SpiderMonkey in Firefox) that reads your code, compiles hot paths to machine code, and runs it on a **single main thread**—one line at a time via a Call Stack. The engine itself only knows core language rules; the **host environment** (browser vs. Node.js) plugs in extra superpowers like `document` or `fs`.

```diagram
{
  "type": "flow",
  "title": "JS Engine Parse -> Compile -> Execute Pipeline",
  "caption": "Engines tokenize source into an AST, run bytecode quickly in an interpreter (Ignition), JIT-compile hot functions, and execute frames on one Call Stack.",
  "nodes": [
    { "label": "Source Code", "sub": "UTF-8 .js text", "tone": "default" },
    { "label": "Parser -> AST", "sub": "Tokens & Syntax Tree", "tone": "accent" },
    { "label": "Ignition + JIT", "sub": "Bytecode & Machine", "tone": "amber" },
    { "label": "Call Stack", "sub": "Single Main Thread", "tone": "emerald" }
  ],
  "edges": ["tokenize", "compile", "run"]
}
```

## Browser DevTools vs. Node.js Runtime

You already have two instant playgrounds for running JavaScript:

1. **Browser DevTools Console**: Open any webpage, press `F12` (or `Ctrl+Shift+J` / `Cmd+Option+J`), and run live expressions against the page's DOM.
2. **Node.js**: Install Node.js LTS to run `.js` files outside any browser—ideal for scripts, APIs, and build tools.

```bash
# Check Node.js version and execute a script
node --version
node app.js
```

```javascript
// app.js — works in both Browser Console and Node.js!
const start = Date.now();
console.log("Running JavaScript at:", new Date(start).toISOString());
```

## Loading Scripts Safely: `<script defer>` & `"use strict"`

By default, an inline or blocking `<script>` in `<head>` pauses HTML parsing while the script downloads and executes—meaning `document.querySelector()` returns `null` because the HTML below hasn't been parsed yet! Always use **`defer`** (or `type="module"`).

| Attribute | Downloads while HTML parses? | Runs in exact HTML order? | Waits until HTML is parsed? |
| :--- | :---: | :---: | :---: |
| `<script src="...">` | No (blocks parser!) | Yes | No |
| `<script async src="...">` | Yes | **No** (runs ASAP) | No |
| `<script defer src="...">` | Yes | **Yes** | **Yes** |

Also place `"use strict";` at the top of classic scripts (ES modules enable strict mode automatically) so silent mistakes—like assigning to an undeclared variable—throw an immediate `ReferenceError` instead of leaking globals.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>CodeShelf</title>
    <!-- Downloads in parallel, executes cleanly after HTML is parsed -->
    <script defer src="main.js"></script>
  </head>
  <body>
    <h1 id="heading">Hello JS</h1>
  </body>
</html>
```

```javascript
// main.js
"use strict";

const heading = document.querySelector("#heading");
heading.textContent = "Ready on the main thread!";
```

## Watch Out: Blocking the Single Main Thread

Because JavaScript runs on one main thread in the browser, a synchronous heavy loop freezes clicks, scrolling, and animations until it finishes. Keep synchronous startup work fast and never run `while (true)` on the main thread.

## Key Takeaways

- JavaScript engines (V8, SpiderMonkey) execute core JS on a single main thread, while the host environment (browser or Node.js) provides APIs like `document` or `node:fs`.
- Always load classic browser scripts with `<script defer>` (or `type="module"`) so HTML parsing finishes before DOM queries run.
- Add `"use strict";` at the top of classic scripts so accidental undeclared globals fail fast with a `ReferenceError`.
- Keep startup work lightweight so synchronous loops never freeze scrolling, clicks, or animations.

## Related Chapters

- [JavaScript Basics](/book/javascript/01-basics)
- [ES Modules & Modern Tooling](/book/javascript/08-modules-tooling)
- [HTML Scripts & Templates](/book/html/scripts-templates)

## Practice

1. Open your browser DevTools Console, inspect `navigator.userAgent`, and change the `document.title` of the current tab.
2. Create a `hello.js` file with `"use strict";` and run it in your terminal using `node hello.js`.
3. Build an `index.html` file with a `<button>` and link `app.js` using `<script defer>` so the script safely logs the button's text.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Press `F12` (or `Ctrl+Shift+J` / `Cmd+Option+J`) to open the Console tab and run:

```javascript
console.log(navigator.userAgent);
document.title = "CodeShelf Playground";
```

`navigator` and `document` are browser host APIs, so updating `document.title` immediately changes the browser tab label.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Create `hello.js`:

```javascript
"use strict";

const runtime = process.version;
console.log("Hello from Node.js", runtime);
```

Run `node hello.js` in your terminal. With `"use strict";` enabled, writing `x = 10` without `let`/`const` will throw a `ReferenceError` instead of silently creating a global.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

With `defer`, the browser downloads `app.js` in parallel and waits until the HTML DOM is parsed before executing it:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script defer src="app.js"></script>
  </head>
  <body>
    <button id="go">Run Demo</button>
  </body>
</html>
```

```javascript
// app.js
"use strict";

const btn = document.querySelector("#go");
console.log(btn.textContent); // "Run Demo"
```

</details>
