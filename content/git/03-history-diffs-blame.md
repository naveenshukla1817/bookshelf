---
title: "03. Inspecting History & Diffs"
order: 3
readTime: "4 min"
level: "Beginner"
---

# Inspecting History & Diffs

How can you tell in three seconds what you changed since your last commit, what is already queued in your staging box, and who wrote a suspicious line six months ago?

## The Mental Model: Three Lenses on Time

Git stores every state of your codebase, and inspecting it comes down to choosing which two points you want to compare:

- **`git diff`** compares *Working Tree vs. Staging Area* (unstaged edits).
- **`git diff --staged`** compares *Staging Area vs. Last Commit* (what is about to be committed).
- **`git log` & `git show`** inspect *committed history* across time.

## Reading Diffs Before You Commit

Never commit blindly. Checking your diffs catches leftover `console.log` statements, accidental deletions, and typos before they enter history.

```bash
# Show unstaged changes in your working files
git diff

# Show changes already staged with `git add` (ready for commit)
git diff --staged

# Compare two specific commits or branches
git diff a1b2c3d..f4e5d6a

# Summarize which files changed and how many lines were added/removed
git diff --stat
```

In diff output, `-` lines (red) show what was removed and `+` lines (green) show what was added, framed by `@@ -12,6 +12,7 @@` hunk headers indicating line numbers.

## Navigating Commit History with `git log`

Plain `git log` dumps verbose paragraphs. Combine flags—or save an alias—for a clean bird's-eye graph of commits and branches.

```bash
# Compact, visual commit graph with branch/tag pointers
git log --oneline --graph --decorate --all

# Inspect the last 5 commits along with their full diffs
git log -n 5 -p

# Filter history to commits touching a single file
git log --oneline -- src/auth.py
```

## Inspecting Commits and Line Ownership

When you find an interesting commit hash, `git show` reveals its metadata and exact diff. When you want to know *why* a single line exists, `git blame` maps every line of a file to the commit and author that last touched it.

```bash
# Show full commit message + patch for a specific commit or HEAD
git show HEAD
git show 9f3c12a

# Annotate every line in server.js with commit hash, author, and date
git blame -L 10,30 server.js
```

## Watch Out: Treating `git blame` as a Finger-Pointer

`git blame` isn't for blaming coworkers—it's for finding **context**. Pairing `git blame -L` with `git show <hash>` reveals the commit message and PR context explaining *why* a weird workaround was written before you accidentally delete it.

## Key Takeaways

- `git diff` compares Working Tree vs. Staging Area, whereas `git diff --staged` compares Staging Area vs. `HEAD` (what your next commit will record).
- `git log --oneline --graph --decorate --all` condenses commit history into a compact visual tree with branch and tag pointers.
- `git show <hash>` inspects a single commit's author, message, and exact diff patch.
- Pairing `git blame -L <start>,<end> <file>` with `git show <hash>` reveals *why* a line was written before you refactor or delete it.

## Related Chapters

- [02. Initializing & First Commits](/book/git/02-init-staging-commits)
- [08. Undoing Mistakes Locally](/book/git/08-undoing-mistakes)
- [18. Advanced Git Forensics](/book/git/18-git-forensics)

## Practice

1. Modify a tracked file, run `git diff`, then stage it with `git add` and observe how `git diff` becomes empty while `git diff --staged` displays your change.
2. Run `git log --oneline --graph --decorate` in your repo and inspect the most recent commit using `git show HEAD`.
3. Run `git blame` on a file with at least 10 lines, pick one commit hash from the output, and view its full details with `git show <hash>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Once `git add` copies your edits into the Staging Area, the Working Tree and Staging Area match, so plain `git diff` outputs nothing while `git diff --staged` shows the queued diff against `HEAD`:

```bash
echo "console.log('hi');" >> index.js
git diff              # Shows +console.log('hi');
git add index.js
git diff              # Empty output
git diff --staged     # Shows +console.log('hi');
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`git log --oneline --graph --decorate` lists abbreviated hashes and commit titles with branch pointers, and `git show HEAD` prints the full patch for the tip commit:

```bash
git log --oneline --graph --decorate
git show HEAD
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Annotate lines with `git blame`, copy a short commit hash from the left column, and inspect the commit's full context:

```bash
git blame -L 1,10 README.md
# Copy a hash like 4e8a1b2 from the output, then run:
git show 4e8a1b2
```

</details>
