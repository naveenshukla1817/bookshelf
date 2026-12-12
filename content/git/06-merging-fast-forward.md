---
title: "06. Merging & Fast-Forward vs 3-Way"
order: 6
readTime: "4 min"
level: "Beginner"
---

# Merging & Fast-Forward vs 3-Way

Why does `git merge` sometimes create a brand-new "Merge branch..." commit, and other times quietly slide `main` forward with zero extra commits?

## The Mental Model: Two Shapes of History

When you merge a feature branch back into `main`, Git checks whether `main` received any new commits since you branched off:

1. **Fast-Forward Merge**: `main` stood still while your feature branch moved ahead. There is nothing to combine—Git simply moves the `main` sticky note forward to match your branch.
2. **3-Way Merge**: Both `main` and your feature branch have new, divergent commits. Git finds their common ancestor (the merge base) and creates a brand-new **merge commit** with *two* parents.

```text
Fast-forward:        c1 --- c2 --- c3 (main, feat)

3-way merge:         c1 --- c2 --- c4 ------ M (main)
                             \              /
                              c3 --- c5 ---/ (feat)
```

```diagram
{
  "type": "graph",
  "title": "Fast-Forward vs. 3-Way Merge Topology",
  "caption": "Fast-forward simply slides main forward when history is linear; 3-way merge creates a two-parent merge commit M when branches diverge.",
  "nodes": [
    { "id": "f1", "label": "c1", "x": 70, "y": 70, "tone": "default" },
    { "id": "f2", "label": "c2", "x": 170, "y": 70, "tone": "default" },
    { "id": "f3", "label": "c3", "sub": "FF target", "x": 275, "y": 70, "tone": "emerald" },
    { "id": "m1", "label": "c1", "x": 70, "y": 165, "tone": "default" },
    { "id": "m2", "label": "c2", "sub": "merge base", "x": 170, "y": 165, "tone": "default" },
    { "id": "m4", "label": "c4", "sub": "on main", "x": 285, "y": 165, "tone": "default" },
    { "id": "m3", "label": "c3", "sub": "on feat", "x": 285, "y": 235, "tone": "accent" },
    { "id": "M", "label": "M", "sub": "merge commit", "x": 415, "y": 165, "tone": "amber" }
  ],
  "edges": [
    { "from": "f2", "to": "f1", "directed": true },
    { "from": "f3", "to": "f2", "directed": true, "tone": "accent" },
    { "from": "m2", "to": "m1", "directed": true },
    { "from": "m4", "to": "m2", "directed": true },
    { "from": "m3", "to": "m2", "directed": true, "tone": "accent" },
    { "from": "M", "to": "m4", "directed": true },
    { "from": "M", "to": "m3", "directed": true, "tone": "amber" }
  ],
  "badges": [
    { "label": "Fast-Forward: main", "x": 275, "y": 28, "tone": "emerald" },
    { "label": "3-Way Merge", "x": 415, "y": 122, "tone": "amber" }
  ]
}
```

## Performing Fast-Forward and 3-Way Merges

Always switch to the **receiving** branch (`main`) before running `git merge <source-branch>`.

```bash
# Switch to the target branch that will receive the changes
git switch main

# Merge feat/footer into main (auto-selects fast-forward or 3-way)
git merge feat/footer

# Force a merge commit even when fast-forward is possible
git merge --no-ff feat/payments -m "Merge feat/payments into main"

# Delete the feature branch safely after it is merged
git branch -d feat/footer
```

| Strategy | Flag | History Shape | Best For |
| :--- | :--- | :--- | :--- |
| Fast-forward | `--ff` (default) | Flat, linear timeline | Tiny fixes & solo repos |
| Explicit merge commit | `--no-ff` | Preserves feature bubble | Grouping multi-commit features |
| Fast-forward only | `--ff-only` | Fails if branches diverged | Enforcing clean linear merges |

## Deleting Merged Branches Cleanly

Once `feat/footer` is merged into `main`, its commits are already reachable from `main`. Deleting the branch pointer keeps your repo tidy without losing any history:

- `git branch -d feat/footer` refuses to delete if unmerged commits would be orphaned (safe).
- `git branch -D feat/experiment` force-deletes an abandoned branch even if unmerged.

## Watch Out: Merging in Reverse

A classic slip is running `git merge main` while still on `feat/login` thinking you merged your feature into `main`. That updates your feature branch instead! Always check your prompt or run `git branch` before merging so you know which branch pointer is about to move.

## Key Takeaways

- A **fast-forward merge** occurs when the receiving branch has no new commits since branching—Git simply moves the branch pointer forward.
- A **3-way merge** reconciles divergent histories using their common ancestor (merge base) and creates a two-parent merge commit.
- Always switch to the **receiving** branch (`git switch main`) before running `git merge <source>`, and use `--no-ff` when you want to preserve feature groupings.
- Delete merged branches safely with `git branch -d <name>` to keep your workspace clean without losing reachable commits.

## Related Chapters

- [05. Branching Fundamentals](/book/git/05-branching-fundamentals)
- [07. Resolving Merge Conflicts](/book/git/07-merge-conflicts)
- [13. Rebasing & Interactive Rebase](/book/git/13-rebasing-interactive)

## Practice

1. Create `feat/ff` from `main`, add one commit without touching `main`, switch back to `main`, and run `git merge feat/ff` to observe a fast-forward merge.
2. Now create `feat/diverge`, add a commit there, switch to `main` and add a *different* commit on another file, then run `git merge feat/diverge` to observe a 3-way merge commit.
3. Clean up both branches with `git branch -d` and inspect the graph with `git log --oneline --graph --decorate`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Because `main` stayed still while `feat/ff` added a commit, `git merge` reports `Fast-forward` and moves `main` forward without creating a merge commit:

```bash
git switch -c feat/ff
echo "ok" > ff.txt && git add ff.txt && git commit -m "feat: add ff.txt"
git switch main
git merge feat/ff   # Output includes: Fast-forward
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Because both `main` and `feat/diverge` have independent commits after their shared base, Git performs a 3-way merge and creates a merge commit:

```bash
git switch -c feat/diverge
echo "feature" > feat.txt && git add feat.txt && git commit -m "feat: add feat.txt"

git switch main
echo "mainline" > main.txt && git add main.txt && git commit -m "chore: add main.txt"

git merge feat/diverge --no-edit   # Merge made by the 'ort' strategy
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Both branches are now fully reachable from `main`, so `-d` deletes them safely and `git log` shows the straight fast-forward segment plus the 3-way merge bubble:

```bash
git branch -d feat/ff feat/diverge
git log --oneline --graph --decorate
```

</details>
