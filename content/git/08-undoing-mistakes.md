---
title: "08. Undoing Mistakes Locally"
order: 8
readTime: "4 min"
level: "Intermediate"
---

# Undoing Mistakes Locally

What happens when you accidentally wipe out hours of commits with `git reset --hard`—are they gone forever, or does Git keep a secret safety net?

## The Mental Model: Moving Pointers vs. Editing History

Every "undo" in Git depends on *where* the mistake lives:

- **Unstaged / Staged edits (not committed yet)** → `git restore` discards or unstages changes.
- **Typo in the very last commit** → `git commit --amend` replaces it cleanly.
- **Unwanted local commits** → `git reset` rewinds your branch pointer backward.
- **Emergency recovery** → `git reflog` records *every* movement of `HEAD` for ~90 days.

## Restoring Working Files & Amending

Use `git restore` (added in Git 2.23) for file-level undos, and `--amend` when you forgot a file or mistyped your last commit message.

```bash
# Discard unsaved edits in a single file (matches last commit/index)
git restore app.py

# Unstage a file without losing your edits on disk
git restore --staged .env

# Fix the last commit's message OR fold newly staged files into it
git add forgotten-test.py
git commit --amend -m "feat: add user validator with unit tests"
```

## The Three Modes of `git reset`

`git reset` moves your branch pointer back (for example `HEAD~1`, one commit earlier). Its flag controls what happens to the Staging Area and Working Tree:

| Command | Moves Branch? | Updates Staging Area? | Overwrites Working Tree? |
| :--- | :--- | :--- | :--- |
| `git reset --soft HEAD~1` | Yes | No (changes stay staged!) | No |
| `git reset --mixed HEAD~1` | Yes | Yes (changes stay unstaged) | No |
| `git reset --hard HEAD~1` | Yes | Yes | **Yes (deletes local edits)** |

```bash
# Undo the last 2 commits while keeping all edits ready to re-commit cleanly
git reset --soft HEAD~2
```

```diagram
{
  "type": "flow",
  "title": "How git reset Modes Affect the Three Areas",
  "caption": "Every reset mode rewinds the branch pointer; --soft preserves staged changes, --mixed unstages them, and --hard overwrites the Working Tree.",
  "nodes": [
    { "label": "HEAD~1 Pointer", "sub": "Moved by all modes", "tone": "emerald" },
    { "label": "--soft", "sub": "Keeps staged edits", "tone": "accent" },
    { "label": "--mixed", "sub": "Unstages to disk", "tone": "amber" },
    { "label": "--hard", "sub": "Wipes working tree!", "tone": "rose" }
  ],
  "edges": ["+ Index", "+ Unstage", "+ Wipe"]
}
```

## Rescuing "Lost" Commits with `git reflog`

Even after `git reset --hard`, committed objects aren't deleted immediately—they just become unreachable. `git reflog` shows the local log of where `HEAD` used to point:

```bash
# View recent HEAD positions (even deleted/reset commits appear here)
git reflog

# Jump back to the exact state before the accidental hard reset
git reset --hard HEAD@{2}
```

## Watch Out: Rewriting Commits Already Pushed

`git commit --amend` and `git reset` create **brand-new commit hashes**. That is completely safe for local, unpushed commits—but if you amend or reset commits already pushed to a shared `main` branch, teammates' histories will diverge painfully.

## Key Takeaways

- Use `git restore <file>` to discard unstaged working edits and `git restore --staged <file>` to unstage a file without losing disk changes.
- `git commit --amend` replaces the most recent local commit to fix a message or fold in forgotten staged changes.
- `git reset` moves `HEAD` backward: `--soft` keeps changes staged, `--mixed` (default) unstages them, and `--hard` discards working edits too.
- `git reflog` records every local `HEAD` movement for ~90 days, letting you recover commits wiped by an accidental `git reset --hard`.

## Related Chapters

- [03. Inspecting History & Diffs](/book/git/03-history-diffs-blame)
- [09. Stashing & Cleaning](/book/git/09-stashing-cleaning)
- [14. Safe Shared Undo: Revert & Cherry-Pick](/book/git/14-revert-cherry-pick)

## Practice

1. Edit a file, verify it appears in `git status`, then discard the edit cleanly with `git restore <file>`.
2. Make a commit with a typo in its message, then fix both the message and add one extra line using `git commit --amend`.
3. Create a dummy commit, destroy it with `git reset --hard HEAD~1`, then find its hash in `git reflog` and restore it!

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`git restore` overwrites the unstaged working file with the last staged/committed version:

```bash
echo "temp edit" >> README.md
git status                # modified: README.md
git restore README.md
git status                # nothing to commit, working tree clean
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Stage your extra line first, then run `git commit --amend` with the corrected message to replace the previous local commit:

```bash
git commit --allow-empty -m "feat: addd login"   # Typo in message
echo "extra line" >> README.md
git add README.md
git commit --amend -m "feat: add login and README note"
git log -n 1 --stat
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Even though `reset --hard` removes the commit from `git log`, `git reflog` preserves its hash so you can reset back to it:

```bash
echo "important" > rescue.txt
git add rescue.txt && git commit -m "feat: work to rescue"
git reset --hard HEAD~1      # Commit vanishes from git log

git reflog                   # Find the commit hash before the reset (e.g. HEAD@{1})
git reset --hard HEAD@{1}    # Restores rescue.txt and the commit!
```

</details>
