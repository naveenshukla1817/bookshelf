---
title: "02. Initializing & First Commits"
order: 2
readTime: "7 min"
level: "Beginner"
---

# Initializing & First Commits

Why does Git force you to run `git add` before `git commit` instead of saving your edited files in a single step?

## The Mental Model: The Three Areas

Git divides your workspace into three distinct zones. Understanding this pipeline prevents 90% of beginner confusion:

1. **Working Tree**: Your live project files on disk where you edit code.
2. **Staging Area (Index)**: A packing box where you carefully curate *which* changes belong in the next snapshot.
3. **Repository (`.git`)**: The permanent vault of committed snapshots.

Think of it like shipping orders: you work in the warehouse (Working Tree), pack only the ready items into a box (`git add`), and seal and ship the box (`git commit`).

## Initializing a Repository & Checking Status

Start tracking any directory with `git init`, and lean on `git status` constantly—it tells you both what changed and the exact command to run next.

```bash
mkdir task-cli && cd task-cli
git init

# Create a README and inspect repository state
echo "# Task CLI" > README.md
git status
```

`git status` marks `README.md` as **Untracked**. Git sees the file on disk, but it is not yet in the staging area.

## Staging and Committing Changes

Stage specific files (or only parts of a file with `-p`), then create a permanent commit with a clear, imperative message.

```bash
# Move README.md into the staging area
git add README.md

# Or stage all modified and new files in the current directory
git add .

# Seal the staged snapshot into history
git commit -m "docs: add project README"

# Interactive partial staging — stage individual hunks of a file
git add -p app.py
```

### Conventional Commit Messages

Write commit subjects in the imperative mood ("add", "fix", "remove" — not "added" or "fixes") under 50–72 characters. Many teams use **Conventional Commits**:

| Prefix | Meaning | Example |
| :--- | :--- | :--- |
| `feat:` | New user-facing feature | `feat: add CSV export command` |
| `fix:` | Bug fix | `fix: prevent crash on empty input` |
| `docs:` | Documentation changes only | `docs: document CLI flags` |
| `refactor:` | Code cleanup without behavior change | `refactor: extract parser helper` |

## Watch Out: Blindly Running `git add .`

Running `git add .` before checking `git status` is how temporary debug scripts, API keys, and giant build folders slip into commits. Always run `git status` first—or stage explicit filenames so unrelated edits stay out of your commit.

## Practice

1. Create a new directory, run `git init`, add a `README.md` file, and observe the output of `git status` before and after `git add README.md`.
2. Make two separate changes—create `index.js` and `styles.css`—but stage and commit *only* `index.js` first, then commit `styles.css` in a second commit.
3. Edit `README.md` twice in different sections and practice staging only one change using `git add -p README.md`.
