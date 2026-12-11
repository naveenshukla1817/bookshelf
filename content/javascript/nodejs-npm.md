---
title: "17. Node.js & npm"
order: 17
readTime: "10 min"
level: "Intermediate"
---

# Node.js & npm

How does JavaScript read files from your hard drive and spin up a web server without a browser—and why do some Node files use `require()` while modern ones use `import`?

## The Mental Model: Same V8 Engine, OS-Level Superpowers

Browser JavaScript is sandboxed away from your disk and OS sockets for safety. **Node.js** strips away the browser DOM and instead binds V8 to C++ OS APIs (`libuv`) for files, paths, processes, and TCP/HTTP servers—always prefixed cleanly with **`node:`** in modern code.

## Core Built-In Modules: `node:fs/promises`, `node:path`, `node:http`

Prefer promise-based `node:fs/promises` over legacy callbacks or blocking `*Sync` calls in servers, and always build file paths with `node:path` so slashes work identically on Windows, macOS, and Linux:

```javascript
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import http from "node:http";

const dataFile = path.join(import.meta.dirname, "books.json");

const server = http.createServer(async (req, res) => {
  if (req.url === "/api/books" && req.method === "GET") {
    const raw = await readFile(dataFile, "utf8");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(raw);
    return;
  }
  res.writeHead(404);
  res.end("Not Found");
});

server.listen(3000, () => console.log("Listening on http://localhost:3000"));
```

## `package.json`, npm & CommonJS vs. ESM

Every Node project is anchored by **`package.json`**, which records scripts (`npm run dev`), third-party `dependencies` installed into `node_modules/`, and your module system:

| Feature | CommonJS (Legacy default) | ES Modules (Modern standard) |
| :--- | :--- | :--- |
| Syntax | `const fs = require("node:fs")` / `module.exports` | `import fs from "node:fs"` / `export` |
| Activation | `.cjs` or no `"type"` field | `.mjs` or `"type": "module"` in `package.json` |
| Top-level `await` | Not supported | **Supported** |

```json
{
  "name": "codeshelf-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "dependencies": {}
}
```

Notice `node --watch`—built right into modern Node.js—automatically restarts your server whenever a file changes!

## Watch Out: Calling `fs.readFileSync()` Inside HTTP Handlers

Because Node.js handles requests on a single event loop, calling synchronous functions like `readFileSync` inside a request handler stalls **every other connected user** until the disk read finishes. Reserve `*Sync` methods strictly for one-time CLI scripts or startup configuration.

## Practice

1. Initialize a new folder with `npm init -y`, set `"type": "module"`, and add a `"start"` script in `package.json`.
2. Write a CLI script using `node:fs/promises` and `node:path` that reads a JSON array of notes, appends a new timestamped note, and writes it back formatted with `JSON.stringify(notes, null, 2)`.
3. Run the `node:http` server above with `node --watch server.js` and test `/api/books` using `curl` or your browser.
