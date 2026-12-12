---
title: "09. Stashing & Cleaning"
order: 9
readTime: "4 min"
level: "Intermediate"
---

# Stashing & Cleaning

What do you do when you are halfway through a messy feature, haven't reached a clean commit point yet, and an urgent bug forces you to switch branches right now?

## The Mental Model: A Temporary Clipboard Shelf

You shouldn't make half-broken "WIP" commits just to switch branches. **`git stash`** sweeps your uncommitted working tree and staged edits onto a neat **LIFO stack** (a shelf inside `.git`), leaving your working directory spotless so you can jump to another branch immediately.

Meanwhile, **`git clean`** permanently sweeps away untracked junk files (like leftover build artifacts) that `.gitignore` isn't ignoring.

## Saving and Restoring Work with `git stash`

Always label stashes with `-m` so you remember what each entry contains days later, and include `-u` when you also want to stash brand-new untracked files.

```bash
# Stash tracked changes with a descriptive label
git stash push -m "wip: checkout form validation"

# Stash tracked AND untracked new files together
git stash push -u -m "wip: new payment helper"

# Inspect all saved stashes on the shelf
git stash list

# Restore the latest stash AND remove it from the shelf
git stash pop

# Restore a specific stash WITHOUT removing it (safe when testing across branches)
git stash apply stash@{1}

# Delete a stash once you no longer need it
git stash drop stash@{0}
```

| Command | Keeps Stash in List? | Best Used When... |
| :--- | :--- | :--- |
| `git stash pop` | No (applies & drops) | Resuming work on the same branch |
| `git stash apply` | Yes | Applying changes safely or to multiple branches |
| `git stash branch fix-ui` | No (creates branch & pops) | Your stash conflicts with `main` |

## Removing Untracked Clutter with `git clean`

Because `git clean` deletes untracked files *permanently* (there is no `reflog` for files never committed!), **always dry-run with `-n` first**.

```bash
# Dry run: preview which untracked files & directories would be deleted
git clean -nd

# Force-delete untracked files and untracked directories
git clean -fd
```

## Watch Out: Running `git clean -fdx` Blindly

Adding `-x` to `git clean` deletes **ignored files too**—including your `.env` secrets and `node_modules/`! Stick to `git clean -nd` first to inspect every path before removing the `-n` flag.

## Key Takeaways

- `git stash push -u -m "..."` shelves both tracked modifications and untracked files onto a LIFO stack so you can switch branches with a clean workspace.
- Prefer `git stash pop` when resuming work on the same branch (applies and removes the entry) and `git stash apply` when keeping a reusable copy.
- `git clean` permanently deletes untracked files outside `reflog` recovery—always run `git clean -nd` to preview paths before running `git clean -fd`.
- Avoid `git clean -fdx` unless you intentionally want to wipe ignored files such as `.env` secrets and `node_modules/`.

## Related Chapters

- [05. Branching Fundamentals](/book/git/05-branching-fundamentals)
- [08. Undoing Mistakes Locally](/book/git/08-undoing-mistakes)
- [18. Advanced Git Forensics](/book/git/18-git-forensics)

## Practice

1. Modify a tracked file and create a new untracked file `notes.tmp`, then stash both using `git stash push -u -m "test stash"` and verify `git status` is clean.
2. Run `git stash list`, then restore your work using `git stash pop` and verify both changes return.
3. Create two junk untracked files, preview deletion with `git clean -nd`, then remove them with `git clean -fd`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Without `-u`, `git stash` ignores untracked files like `notes.tmp`; adding `-u` sweeps both into the stash entry:

```bash
echo "// wip" >> index.js
echo "scratch" > notes.tmp
git stash push -u -m "test stash"
git status   # nothing to commit, working tree clean
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`git stash list` shows `stash@{0}: On <branch>: test stash`, and `git stash pop` restores both the tracked modification and `notes.tmp` while dropping the entry:

```bash
git stash list
git stash pop
git status   # index.js is modified and notes.tmp is back as untracked
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Always preview with `-n` (dry run) before passing `-f` (force):

```bash
touch junk1.tmp junk2.tmp
git clean -nd   # Lists: Would remove junk1.tmp, junk2.tmp
git clean -fd   # Actually deletes junk1.tmp and junk2.tmp
```

</details>
