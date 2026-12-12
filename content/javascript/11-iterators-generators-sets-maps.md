---
title: "22. Map, Set, Iterators & Generators"
order: 22
readTime: "4 min"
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

## Key Takeaways

- `Map` supports keys of any type without `Object.prototype` key collisions (`"__proto__"`, `"toString"`), while `Set` deduplicates values in average $O(1)$ time.
- `WeakMap` holds object keys weakly so removed DOM nodes or objects can still be garbage-collected.
- Generator functions (`function*` + `yield`) build lazy iterators that pause and resume on demand inside `for...of` or spread syntax.
- `JSON.stringify()` drops `Map` and `Set` contents—convert them with `[...set]` or `Object.fromEntries(map)` before serializing.

## Related Chapters

- [Arrays & Objects](/book/javascript/03-arrays-objects)
- [Arrays & Objects Complete](/book/javascript/arrays-objects-complete)
- [Testing & Security Deep Dive](/book/javascript/testing-security-deep)

## Practice

1. Write `uniqueBy(items, keyFn)` using a `Set` to deduplicate an array of objects by `id`.
2. Build an LRU-friendly lookup cache using `Map` (remember: `Map` preserves insertion order!).
3. Write an infinite `idGenerator(prefix)` using `function*` and pull the first 4 IDs cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```javascript
function uniqueBy(items, keyFn) {
  const seen = new Set();
  return items.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const users = [
  { id: 1, name: "Asha" },
  { id: 1, name: "Asha Dup" },
  { id: 2, name: "Ravi" },
];
console.log(uniqueBy(users, (u) => u.id));
```

`seen.has(key)` runs in constant average time, keeping deduplication $O(n)$ overall.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```javascript
class LruCache {
  #map = new Map();
  #limit;

  constructor(limit = 3) {
    this.#limit = limit;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const val = this.#map.get(key);
    // Refresh recency by re-inserting at the end
    this.#map.delete(key);
    this.#map.set(key, val);
    return val;
  }

  set(key, val) {
    if (this.#map.has(key)) this.#map.delete(key);
    this.#map.set(key, val);
    if (this.#map.size > this.#limit) {
      const oldestKey = this.#map.keys().next().value;
      this.#map.delete(oldestKey);
    }
  }
}
```

Because `Map` preserves insertion order, `this.#map.keys().next().value` is always the least-recently-used key.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
function* idGenerator(prefix = "id") {
  let n = 1;
  while (true) {
    yield `${prefix}-${n}`;
    n += 1;
  }
}

const gen = idGenerator("task");
const firstFour = Array.from({ length: 4 }, () => gen.next().value);
console.log(firstFour); // ["task-1", "task-2", "task-3", "task-4"]
```

Even with `while (true)`, the generator only advances when `.next()` is called, so it never hangs the thread.

</details>
