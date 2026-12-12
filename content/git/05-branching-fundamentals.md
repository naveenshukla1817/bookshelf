---
title: "05. Branching Fundamentals"
order: 5
readTime: "4 min"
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

```diagram
{
  "type": "graph",
  "title": "Branch Pointers on a Shared Commit Graph",
  "caption": "Branches are lightweight pointers to commits. Creating feat/login forks history from c2 while main advances to c3.",
  "nodes": [
    { "id": "c1", "label": "c1", "sub": "init", "x": 70, "y": 75, "tone": "default" },
    { "id": "c2", "label": "c2", "sub": "base", "x": 180, "y": 75, "tone": "default" },
    { "id": "c3", "label": "c3", "sub": "docs", "x": 300, "y": 75, "tone": "emerald" },
    { "id": "c4", "label": "c4", "sub": "auth UI", "x": 300, "y": 165, "tone": "accent" },
    { "id": "c5", "label": "c5", "sub": "login API", "x": 420, "y": 165, "tone": "amber" }
  ],
  "edges": [
    { "from": "c2", "to": "c1", "directed": true },
    { "from": "c3", "to": "c2", "directed": true },
    { "from": "c4", "to": "c2", "directed": true, "tone": "accent" },
    { "from": "c5", "to": "c4", "directed": true, "tone": "amber" }
  ],
  "badges": [
    { "label": "main", "x": 300, "y": 32, "tone": "emerald" },
    { "label": "HEAD: feat/login", "x": 420, "y": 124, "tone": "amber" }
  ]
}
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

## Key Takeaways

- A Git branch is just a 41-byte pointer file holding a commit SHA-1 hash, making branch creation and switching virtually instantaneous.
- `HEAD` points to your active branch name (or directly to a commit in **detached HEAD** state).
- Prefer `git switch` and `git switch -c` over the legacy overloaded `git checkout` command for switching and creating branches.
- Always commit or stash uncommitted edits before switching branches so unfinished changes don't follow you across contexts.

## Related Chapters

- [06. Merging & Fast-Forward vs 3-Way](/book/git/06-merging-fast-forward)
- [09. Stashing & Cleaning](/book/git/09-stashing-cleaning)
- [11. Pull Requests & Code Review](/book/git/11-pull-requests-reviews)

## Practice

1. Create a new branch `feat/header` using `git switch -c feat/header`, make two commits on it, and run `git log --oneline --graph --decorate --all`.
2. Switch back to `main` with `git switch main` and verify that the commits from `feat/header` do not appear in `main` yet.
3. Run `cat .git/HEAD` before and after switching branches to watch the pointer update in real time.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Creating the branch and committing twice advances `feat/header` ahead of `main`:

```bash
git switch -c feat/header
echo "<header>App</header>" > header.html
git add header.html && git commit -m "feat: add header markup"
echo "header { padding: 1rem; }" >> styles.css
git add styles.css && git commit -m "style: style header"
git log --oneline --graph --decorate --all
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Switching back moves `HEAD` to `main`, whose pointer has not changed:

```bash
git switch main
git log --oneline   # Only shows commits made on main
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`.git/HEAD` stores a symbolic reference (`ref: refs/heads/<branch>`) that updates whenever `git switch` runs:

```bash
git switch feat/header
cat .git/HEAD   # ref: refs/heads/feat/header

git switch main
cat .git/HEAD   # ref: refs/heads/main
```

</details>
