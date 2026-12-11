---
title: "05. Branching Fundamentals"
order: 5
readTime: "7 min"
level: "Beginner"
---

# Branching Fundamentals

How can Git create and switch to a brand-new branch of a 100,000-line codebase in less than a millisecond without copying a single folder?

## The Mental Model: Sticky Notes on Commits

In older tools, branching meant duplicating the entire project directory. In Git, a branch is literally a **41-byte text file** containing the 40-character SHA-1 hash of a single commit (plus a newline).

And **`HEAD`** is simply another pointer—usually pointing to the *current branch name*, which in turn points to the latest commit on that branch. When you commit, Git creates a new commit pointing back to the old one and slides the active branch sticky note forward by one step.

```text
c1 <--- c2 <--- c3  (main)
                 \
                  c4 <--- c5  (feat/login)  <-- HEAD
```

## Creating and Switching Branches

Modern Git (`2.23+`) introduced `git switch` as a clearer, safer alternative to the overloaded `git checkout` command.

```bash
# List local branches (* marks your current branch)
git branch

# Create a new branch AND switch to it immediately
git switch -c feat/login

# Switch back to an existing branch
git switch main

# Rename the current branch
git branch -m feat/auth-flow

# Inspect where HEAD actually points inside .git
cat .git/HEAD
```

| Action | Modern Command | Legacy Equivalent |
| :--- | :--- | :--- |
| Switch branch | `git switch main` | `git checkout main` |
| Create & switch | `git switch -c feat/ui` | `git checkout -b feat/ui` |
| Delete merged branch | `git branch -d feat/ui` | `git branch -d feat/ui` |

## Detached HEAD State

If you check out a specific commit hash directly (`git switch --detach a1b2c3d`), `HEAD` points straight at a commit instead of a branch name. You can inspect old code safely—just don't make new commits without creating a branch first, or they won't belong to any named line of history.

```bash
# Save work started while in detached HEAD by creating a branch right there
git switch -c rescue-branch
```

## Watch Out: Uncommitted Changes Following You Across Branches

Uncommitted edits in your Working Tree aren't bound to a branch—they belong to your workspace. When you run `git switch other-branch`, Git carries your uncommitted edits with you unless they conflict with files on the target branch (in which case Git aborts the switch). Always commit or stash before switching contexts.

## Practice

1. Create a new branch `feat/header` using `git switch -c feat/header`, make two commits on it, and run `git log --oneline --graph --decorate --all`.
2. Switch back to `main` with `git switch main` and verify that the commits from `feat/header` do not appear in `main` yet.
3. Run `cat .git/HEAD` before and after switching branches to watch the pointer update in real time.
