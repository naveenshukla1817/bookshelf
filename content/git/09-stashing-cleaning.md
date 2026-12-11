---
title: "09. Stashing & Cleaning"
order: 9
readTime: "7 min"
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

## Practice

1. Modify a tracked file and create a new untracked file `notes.tmp`, then stash both using `git stash push -u -m "test stash"` and verify `git status` is clean.
2. Run `git stash list`, then restore your work using `git stash pop` and verify both changes return.
3. Create two junk untracked files, preview deletion with `git clean -nd`, then remove them with `git clean -fd`.
