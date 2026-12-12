---
title: "10. Type Assertions & satisfies"
order: 10
readTime: "3 min"
level: "Intermediate"
---

# Type Assertions & satisfies

When `as Config` silently hides missing keys and forces TypeScript to forget specific literal types, how does the `satisfies` operator give you both validation and razor-sharp inference?

## The Mental Model: Trust-Me Stamps vs Safety Inspections

A **type assertion** (`value as Type`) tells the compiler: *"Shut up, I know better than you"*—skipping safety checks if you're wrong. The **`satisfies` operator** (TypeScript 4.9+) is a **safety inspector**: it verifies your value matches a broad type *without* erasing the exact, narrow type you actually wrote.

## `as Type` and Non-Null `!` Risks

Assertions change only the compile-time view—they perform **zero runtime conversion**. Overusing `as` or `!` (the non-null assertion operator) turns compile errors into runtime crashes:

```typescript
// Risky: non-null assertion '!' assumes element always exists
const btn = document.querySelector("#submit")!;
// Crashes with TypeError at runtime if #submit is missing!

// Safer: check explicitly
const safeBtn = document.querySelector("#submit");
if (safeBtn) {
  safeBtn.textContent = "Save";
}

// TypeScript prevents impossible casts like ("hi" as number) unless routed via unknown:
const forced = "123" as unknown as number; // Code smell — avoid!
```

## Why `satisfies` Changed Everything (TS 4.9+)

Suppose you define a theme palette where each color can be a hex `string` OR an `[r, g, b]` tuple:

```typescript
type Color = string | [number, number, number];
type Palette = Record<"primary" | "muted", Color>;

// Problem with ': Palette' annotation -> widens values to 'Color', losing string/tuple methods!
const widePalette: Palette = {
  primary: "#2563eb",
  muted: [100, 116, 139],
};
// widePalette.primary.toUpperCase(); // Error: Property 'toUpperCase' does not exist on type 'Color'

// Solution with 'satisfies' -> validates keys/types AND keeps exact inferred types!
const exactPalette = {
  primary: "#2563eb",
  muted: [100, 116, 139],
} satisfies Palette;

exactPalette.primary.toUpperCase(); // Works! Type is string
exactPalette.muted.map((n) => n);   // Works! Type is [number, number, number]
```

| Tool | Checks Shape? | Preserves Narrow Inference? | Safe at Runtime? |
| :--- | :---: | :---: | :--- |
| `x as Type` | Weak | Overwrites | **No** (trust-based) |
| `x!` | Strips `null`/`undefined` | N/A | **No** (can throw) |
| `x: Type` | Yes | No (widens to `Type`) | Yes |
| `x satisfies Type` | **Yes** | **Yes!** | **Yes** |

## Watch Out: Treating `as MyInterface` as Runtime Validation

Casting `const data = JSON.parse(raw) as User` does **not** verify that `data.email` exists or is a string. Reserve `as` for narrow DOM/test situations where you genuinely possess extra context, and use `satisfies` for configuration objects.

## Key Takeaways

- Type assertions (`as Type` and `!`) perform zero runtime checks and silently suppress compiler warnings if your assumption is wrong.
- `satisfies Type` validates that a value conforms to a broader contract while preserving the narrowest inferred literal and member types.
- Prefer explicit `if` guards or runtime validation over `as` and `!` at DOM and network boundaries.

## Related Chapters

- [09. Enums vs as const Objects](/book/typescript/09-enums-as-const)
- [16. Async TypeScript & Typed Fetch](/book/typescript/16-async-typed-fetch)
- [19. Typing the DOM & Events](/book/typescript/19-typing-dom-events)

## Practice

1. Create a `routes` object validated with `satisfies Record<string, { path: string; auth: boolean }>` and access a route property with full literal autocomplete.
2. Compare `: Record<string, string | number>` vs `satisfies Record<string, string | number>` by calling `.toFixed(2)` on a numeric entry.
3. Replace a dangerous `document.getElementById("app")!` non-null assertion with an explicit `if (!el) throw new Error(...)` guard.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
const routes = {
  home: { path: "/", auth: false },
  dashboard: { path: "/dashboard", auth: true },
} satisfies Record<string, { path: string; auth: boolean }>;

// TypeScript knows exact keys "home" | "dashboard" and literal properties:
console.log(routes.dashboard.path);
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
const wide: Record<string, string | number> = { port: 3000 };
// wide.port.toFixed(2); // Error: 'string | number' has no '.toFixed()'

const exact = { port: 3000 } satisfies Record<string, string | number>;
exact.port.toFixed(2); // Works! Inferred as number
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
const el = document.getElementById("app");
if (!el) {
  throw new Error("Missing #app mount container");
}
el.textContent = "Ready"; // Narrowed safely to HTMLElement
```

</details>
