---
title: "15. Tries (Prefix Trees)"
order: 15
readTime: "6 min"
level: "Advanced"
---

# Tries (Prefix Trees)

How does a search bar suggest `"algorithm"`, `"algebra"`, and `"align"` in microseconds from a 500,000-word dictionary—without scanning the dictionary?

## The Mental Model: A Shared Street Map for Words

A hash set checks exact membership `"alg"` in $O(L)$ time (where $L$ is word length), but it **cannot** answer *"Which stored words start with `'alg'`?"* without looping over every word in the set.

A **Trie** (pronounced "try", from re**trie**val) is a tree where each edge represents a single character. Words that share a common prefix share the same path from the root, branching only where their characters diverge. Checking a prefix of length $L$ takes **$O(L)$ time**, completely independent of how many millions of words are stored!

## Implementing `Trie`: Insert, Search & `startsWith`

```python
class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True  # marks a complete word, not just a prefix

    def _walk(self, prefix: str) -> TrieNode | None:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return None
            curr = curr.children[ch]
        return curr

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._walk(prefix) is not None
```

## Autocomplete & Word Search Pruning

Once `_walk(prefix)` lands on the prefix node, a tiny DFS collects every word below it—powering autocomplete:

```python
    def autocomplete(self, prefix: str, limit: int = 5) -> list[str]:
        node = self._walk(prefix)
        if not node:
            return []
        results: list[str] = []

        def dfs(curr: TrieNode, path: list[str]) -> None:
            if len(results) >= limit:
                return
            if curr.is_end:
                results.append("".join(path))
            for ch in sorted(curr.children):
                path.append(ch)
                dfs(curr.children[ch], path)
                path.pop()

        dfs(node, list(prefix))
        return results
```

In grid problems like **Word Search II**, building a Trie of all target words lets your grid DFS **stop immediately** the moment a board path isn't a valid prefix in the Trie.

| Structure | Exact Lookup | Prefix Search | Memory Overhead |
| :--- | :--- | :--- | :--- |
| Hash Set (`set`) | $O(L)$ avg | $O(N \cdot L)$ | Low (1 slot per word) |
| Sorted Array + Binary Search | $O(L \log N)$ | $O(L \log N + K)$ | Very Low |
| Trie (Prefix Tree) | $O(L)$ | $O(L + \text{matches})$ | Higher (node per char) |

## Watch Out: Confusing `is_end` with Leaf Nodes & Memory Bloat

After inserting `"apple"`, searching `"app"` must return `False` even though the nodes `'a' -> 'p' -> 'p'` exist—always check `node.is_end`. Also, allocating a 26-element array `[None] * 26` per node for sparse alphabets or Unicode wastes huge memory; a `dict` child map stays compact and supports any character set.

## Key Takeaways

- **Tries index strings character by character**: `insert`, `search`, and `starts_with` all run in $O(L)$ time, independent of dictionary size $N$.
- **Distinguish prefixes from complete words**: always check `node.is_end` in `search()`, not just whether the path exists.
- **Use `dict` children for compact sparse branching**: avoiding fixed 26-slot arrays saves memory on large alphabets and sparse tries.
- **Prune grid DFS early with a Trie**: aborting as soon as a character is missing from `curr.children` turns brute-force word searches blazing fast.

## Related Chapters

- [Hashing: Maps & Sets](/book/dsa/05-hashing-maps-sets) — when exact $O(L)$ membership suffices without prefix queries.
- [Recursion & Backtracking](/book/dsa/09-recursion-backtracking) — DFS over Trie branches for wildcard matching and Word Search II.
- [Binary Trees & Traversals](/book/dsa/12-binary-trees-traversals) — comparing binary nodes against multi-way Trie nodes.

## Practice

1. Extend `Trie` with `search_wildcard(pattern)` where `'.'` matches any single character (e.g., `"b.d"` matches `"bad"` and `"bed"`).
2. Add a `count_words_starting_with(prefix)` method by storing a `prefix_count` integer on each `TrieNode`.
3. Given a list of words and a sentence, replace every word in the sentence with its shortest root prefix from the dictionary using a Trie.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Run recursive DFS `(node, i)`. For normal characters, follow `node.children[ch]`; for `'.'`, try all `child` nodes in `node.children.values()`.

- **Time complexity**: $O(L)$ without wildcards, $O(26^L)$ worst case with all `'.'`
- **Space complexity**: $O(L)$ recursion depth

```python
def search_wildcard(self, pattern: str) -> bool:
    def dfs(node: TrieNode, i: int) -> bool:
        if i == len(pattern):
            return node.is_end
        ch = pattern[i]
        if ch == ".":
            return any(dfs(child, i + 1) for child in node.children.values())
        return ch in node.children and dfs(node.children[ch], i + 1)
    return dfs(self.root, 0)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Increment `curr.prefix_count += 1` on every node visited during `insert(word)`, then walk `prefix` and return `node.prefix_count` (or `0` if missing).

- **Time complexity**: $O(L)$ for both `insert` and `count_words_starting_with`
- **Space complexity**: $O(1)$ extra per node

```python
class CountTrieNode:
    def __init__(self) -> None:
        self.children: dict[str, CountTrieNode] = {}
        self.prefix_count: int = 0
        self.is_end: bool = False

def count_words_starting_with(root: CountTrieNode, prefix: str) -> int:
    curr = root
    for ch in prefix:
        if ch not in curr.children:
            return 0
        curr = curr.children[ch]
    return curr.prefix_count
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Insert all root words into a Trie, then for each sentence word walk character by character—stop and return the prefix the instant `curr.is_end` becomes `True`.

- **Time complexity**: $O(D + S)$ where $D$ is total dictionary chars and $S$ is sentence length
- **Space complexity**: $O(D)$ for the Trie

```python
def replace_words(roots: list[str], sentence: str) -> str:
    trie = Trie()
    for r in roots:
        trie.insert(r)

    def shortest_root(word: str) -> str:
        curr = trie.root
        for i, ch in enumerate(word):
            if ch not in curr.children:
                return word
            curr = curr.children[ch]
            if curr.is_end:
                return word[: i + 1]
        return word

    return " ".join(shortest_root(w) for w in sentence.split())
```

</details>
