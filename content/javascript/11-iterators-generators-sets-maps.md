---
title: "22. Map, Set, Iterators & Generators"
order: 22
readTime: "10 min"
level: "Advanced"
---

# Map, Set, Iterators & Generators

Why can storing user-controlled keys like `"__proto__"` or `"toString"` inside a plain `{}` object cause subtle bugs—and how do `Map`, `Set`, and generators solve key safety and lazy streams?

## The Mental Model: Purpose-Built Collections & Pauseable Functions

Plain objects `{}` inherit keys from `Object.prototype` and coerce every key into a string. `Map` and `Set` are clean, collision-free hash collections, while **generators (`function*`)** pause execution at `yield` to produce values lazily on demand.

## `Map` vs. Object & `Set` Deduplication

```javascript
const wordCounts = new Map();
for (const word of ["toString", "code", "toString", "js"]) {
  wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
}
console.log(wordCounts.get("toString"), wordCounts.size);  // 2 3

// Set automatically strips duplicates in O(1) average time per item
const tags = new Set(["web", "js", "web", "async"]);
console.log([...tags]);  // ["web", "js", "async"]
```

Bonus: `WeakMap` holds **object keys weakly**—if a DOM element is removed, `WeakMap` lets garbage collection free it without memory leaks!

## Custom Iterators & Generator Functions (`function*`)

Any object with `[Symbol.iterator]()` works with `for...of` and `...` spread. Writing a generator with `function*` + `yield` builds an iterator automatically!

```javascript
function* chunked(items, size) {
  for (let i = 0; i < items.length; i += size) {
    yield items.slice(i, i + size);
  }
}

for (const page of chunked([1, 2, 3, 4, 5], 2)) {
  console.log(page);  // [1, 2], then [3, 4], then [5]
}
```

## Watch Out: `JSON.stringify` Drops `Map` and `Set`!

`JSON.stringify(new Set([1, 2]))` returns `"{}"`! Always convert to arrays first (`[...mySet]` or `Object.fromEntries(myMap)`) before serializing to JSON or `localStorage`.

## Practice

1. Write `uniqueBy(items, keyFn)` using a `Set` to deduplicate an array of objects by `id`.
2. Build an LRU-friendly lookup cache using `Map` (remember: `Map` preserves insertion order!).
3. Write an infinite `idGenerator(prefix)` using `function*` and pull the first 4 IDs cleanly.
