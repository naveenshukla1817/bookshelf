---
title: "09. Enums vs as const Objects"
order: 9
readTime: "8 min"
level: "Intermediate"
---

# Enums vs as const Objects

Why do TypeScript enums emit extra JavaScript runtime objects, allow invalid numbers without complaint, and push many modern codebases toward `as const` objects instead?

## The Mental Model: Compiler-Generated Objects vs Native JS Constants

Unlike `type` and `interface`—which vanish at compile time—a TypeScript `enum` generates real JavaScript code (an IIFE object). An `as const` object gives you the exact same autocomplete and safety using **standard JavaScript syntax** with zero hidden runtime surprises.

## Numeric & String Enum Pitfalls

By default, numeric enums auto-increment from `0` and generate **reverse mappings** (`Status[0] === "Pending"`), doubling object keys and risking accidental numeric assignments:

```typescript
enum NumericRole {
  Admin, // 0
  User,  // 1
}

// Trap 1: In older TS patterns/numeric enums, arbitrary numbers can sneak through or break Object.values()
console.log(Object.keys(NumericRole)); // ["0", "1", "Admin", "User"] — 4 keys for 2 values!

// String enums avoid reverse mapping, but are nominally typed
enum LogLevel {
  Info = "INFO",
  Error = "ERROR",
}
// log(LogLevel.Info) works, but log("INFO") fails compile check!
```

## The Modern `as const` Object Pattern

Using `as const` on a plain object locks every property to its literal value (`readonly`) and lets you extract a union type automatically:

```typescript
export const LogLevel = {
  Info: "INFO",
  Warn: "WARN",
  Error: "ERROR",
} as const;

// Derive union type: "INFO" | "WARN" | "ERROR"
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

function writeLog(level: LogLevel, msg: string): void {
  console.log(`[${level}] ${msg}`);
}

writeLog(LogLevel.Info, "Started"); // Works!
writeLog("INFO", "Started");        // Also works cleanly with JSON/API strings!
```

| Aspect | Numeric `enum` | String `enum` | `as const` Object |
| :--- | :--- | :--- | :--- |
| Emits extra runtime IIFE | Yes (with reverse map) | Yes | **No (plain object)** |
| Works with plain JSON strings | Weak | No (nominal) | **Yes** |
| Tree-shakable in bundlers | Poor | Moderate | **Excellent** |
| Zero TS-only runtime syntax | No | No | **Yes** |

## Watch Out: `const enum` Breaks Under `isolatedModules`

You may see `const enum` in older tutorials—it tries to inline enum values directly at call sites. However, modern bundlers (`esbuild`, Vite, Next.js SWC, `tsc --isolatedModules`) choke on cross-file `const enum`s. Stick to `as const` objects or string union types.

## Practice

1. Create a numeric `enum Direction` and log `Object.values(Direction)` to observe the reverse-mapping keys in compiled JS.
2. Refactor `Direction` into a `const DIRECTION = { ... } as const` object and derive `type Direction = (typeof DIRECTION)[keyof typeof DIRECTION]`.
3. Write a function accepting `Direction` and verify both `DIRECTION.North` and `"NORTH"` compile while `"UP"` fails.
