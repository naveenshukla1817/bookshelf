---
title: "01. Setup, tsc & Why TypeScript Exists"
order: 1
readTime: "4 min"
level: "Beginner"
---

# Setup, tsc & Why TypeScript Exists

Why does JavaScript let you ship a typo like `user.nmae` straight to production, and how can TypeScript catch it before your code even runs?

## The Mental Model: Blueprints That Vanish at Launch

Think of **TypeScript** as architectural blueprints drawn over JavaScript. During development, the TypeScript compiler (`tsc`) checks every wall, doorway, and wire—making sure you never plug a `string` into a function expecting a `number`. Once everything checks out, `tsc` erases the type annotations and emits plain JavaScript for Node.js or the browser. Types exist at **compile time**, never at **runtime**.

## Installing TypeScript & Creating `tsconfig.json`

You install TypeScript as a project dev dependency (or run it via `npx`), initialize a `tsconfig.json`, and compile `.ts` files into `.js`:

```bash
npm init -y
npm install -D typescript
npx tsc --init
```

A minimal starter `tsconfig.json` looks like this:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true
  }
}
```

Now write `src/greet.ts` and compile it:

```typescript
// src/greet.ts
function greet(name: string, visits: number): string {
  return `Welcome back, ${name}! Visit #${visits}.`;
}

console.log(greet("Ada", 4));
// greet("Ada", "4"); // Compile error: Argument of type 'string' is not assignable to 'number'
```

Run `npx tsc` (or `npx tsc --watch` for automatic rebuilds) and inspect `dist/greet.js`:

```javascript
// dist/greet.js — emitted JavaScript (all types erased!)
function greet(name, visits) {
  return `Welcome back, ${name}! Visit #${visits}.`;
}
console.log(greet("Ada", 4));
```

| Phase | What Happens | Who Enforces It |
| :--- | :--- | :--- |
| **Compile Time** | `tsc` checks types and reports mismatches | TypeScript Compiler (`tsc`) |
| **Emit Step** | Type annotations (`: string`) are stripped away | `tsc` / esbuild / swc |
| **Runtime** | Plain JS runs in V8/Node/browser | JavaScript Engine |

```diagram
{
  "type": "flow",
  "title": "tsc Type-Check & JS Emit Pipeline",
  "caption": "TypeScript validates types during compilation, then strips every type annotation when emitting plain JavaScript.",
  "nodes": [
    { "id": "src", "label": "src/*.ts", "sub": "Annotated TS code", "tone": "accent" },
    { "id": "parse", "label": "Parser & Binder", "sub": "Builds AST + symbols", "tone": "default" },
    { "id": "check", "label": "Type Checker", "sub": "Verifies constraints", "tone": "amber" },
    { "id": "emit", "label": "dist/*.js", "sub": "Types erased to JS", "tone": "emerald" }
  ],
  "edges": ["lex/parse", "type-check", "strip types"]
}
```

## Watch Out: Types Do Not Validate External Input at Runtime

Because TypeScript erases all types when compiling to JavaScript, a `: User` annotation cannot protect you from malformed JSON arriving over HTTP or `JSON.parse()`. You still need runtime checks at I/O boundaries—a habit you will master later in this book.

## Key Takeaways

- TypeScript checks types statically at compile time via `tsc` and erases all annotations when emitting JavaScript.
- `tsconfig.json` configures compilation targets, module resolution, output folders (`outDir`/`rootDir`), and `"strict": true`.
- Because types disappear at runtime, external inputs such as HTTP payloads or `JSON.parse()` still require runtime validation.

## Related Chapters

- [02. Type Inference & Basic Types](/book/typescript/02-inference-basic-types)
- [18. Strict tsconfig.json Mastery](/book/typescript/18-tsconfig-strictness)
- [Vite, ESLint & TypeScript Tooling](/book/javascript/tooling-vite-eslint-ts)

## Practice

1. Initialize a fresh folder with `npm init -y`, install `typescript`, and generate `tsconfig.json` with `npx tsc --init`.
2. Create `src/math.ts` with an `add(a: number, b: number): number` function, compile it with `npx tsc`, and inspect the generated `.js` file to verify type erasure.
3. Intentionally pass a string to `add` and observe the exact `TS2345` error message `tsc` prints in your terminal.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Run these commands in an empty directory to create `package.json`, install TypeScript locally, and scaffold `tsconfig.json`:

```bash
mkdir ts-starter && cd ts-starter
npm init -y
npm install -D typescript
npx tsc --init
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Create `src/math.ts` and compile it with `npx tsc`:

```typescript
// src/math.ts
export function add(a: number, b: number): number {
  return a + b;
}
```

In the emitted `dist/math.js` (or `src/math.js` if `outDir` is unset), `: number` is completely removed:

```javascript
export function add(a, b) {
  return a + b;
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Calling `add(2, "3")` triggers `error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.` Notice that `tsc` catches the mismatch before any JavaScript executes.

</details>
