---
title: "01. Setup & How JavaScript Runs"
order: 1
readTime: "8 min"
level: "Beginner"
---

# Setup & How JavaScript Runs

Why can putting a `<script>` tag in `<head>` make your page appear blank—and how can the exact same JavaScript language run both inside a web browser and directly on your terminal?

## The Mental Model: Engines Inside Two Host Environments

JavaScript is executed by an **engine** (such as V8 in Chrome and Node.js, or SpiderMonkey in Firefox) that reads your code, compiles hot paths to machine code, and runs it on a **single main thread**—one line at a time via a Call Stack. The engine itself only knows core language rules; the **host environment** (browser vs. Node.js) plugs in extra superpowers like `document` or `fs`.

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

## Practice

1. Open your browser DevTools Console, inspect `navigator.userAgent`, and change the `document.title` of the current tab.
2. Create a `hello.js` file with `"use strict";` and run it in your terminal using `node hello.js`.
3. Build an `index.html` file with a `<button>` and link `app.js` using `<script defer>` so the script safely logs the button's text.
