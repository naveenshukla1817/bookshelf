---
title: "01. Setup, tsc & Why TypeScript Exists"
order: 1
readTime: "7 min"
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

## Watch Out: Types Do Not Validate External Input at Runtime

Because TypeScript erases all types when compiling to JavaScript, a `: User` annotation cannot protect you from malformed JSON arriving over HTTP or `JSON.parse()`. You still need runtime checks at I/O boundaries—a habit you will master later in this book.

## Practice

1. Initialize a fresh folder with `npm init -y`, install `typescript`, and generate `tsconfig.json` with `npx tsc --init`.
2. Create `src/math.ts` with an `add(a: number, b: number): number` function, compile it with `npx tsc`, and inspect the generated `.js` file to verify type erasure.
3. Intentionally pass a string to `add` and observe the exact `TS2345` error message `tsc` prints in your terminal.
