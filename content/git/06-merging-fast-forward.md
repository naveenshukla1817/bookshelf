---
title: "06. Merging & Fast-Forward vs 3-Way"
order: 6
readTime: "7 min"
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

## Practice

1. Create `feat/ff` from `main`, add one commit without touching `main`, switch back to `main`, and run `git merge feat/ff` to observe a fast-forward merge.
2. Now create `feat/diverge`, add a commit there, switch to `main` and add a *different* commit on another file, then run `git merge feat/diverge` to observe a 3-way merge commit.
3. Clean up both branches with `git branch -d` and inspect the graph with `git log --oneline --graph --decorate`.
