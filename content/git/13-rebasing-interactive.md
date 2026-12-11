---
title: "13. Rebasing & Interactive Rebase"
order: 13
readTime: "8 min"
level: "Intermediate"
---

# Rebasing & Interactive Rebase

How do developers turn seven messy `"wip"`, `"oops"`, and `"fix lint"` commits on a feature branch into two crystal-clear commits resting neatly atop the latest `main`?

## The Mental Model: Uprooting & Replaying Commits

While `git merge` ties two branches together with a merge commit, **`git rebase`** unplugs your feature branch commits and **replays them one by one** onto the tip of `main`. Each replayed commit receives a brand-new SHA-1 hash, creating a clean, straight-line history with zero merge bubbles.

```text
Before rebase:    c1 --- c2 --- c4 (main)
                           \
                            c3 --- c5 (feat)

After rebase:     c1 --- c2 --- c4 (main)
                                   \
                                    c3' --- c5' (feat)
```

## Updating a Feature Branch with `git rebase`

When `main` moves ahead while you're working on `feat/search`, rebase brings your branch up to date without cluttering history with `"Merge branch main into feat/search"` commits:

```bash
# Fetch latest main, then replay feat/search commits on top of origin/main
git fetch origin
git switch feat/search
git rebase origin/main

# If a conflict pauses the rebase: fix the file, stage it, and continue
git add conflicted-file.js
git rebase --continue

# Or abort the rebase cleanly anytime to return to where you started
git rebase --abort
```

## Cleaning History with Interactive Rebase (`-i`)

Before opening a Pull Request, **interactive rebase** lets you edit, combine, reorder, or delete your local commits:

```bash
# Clean up the last 4 commits on your current branch
git rebase -i HEAD~4
```

Git opens an editor listing your commits from oldest (top) to newest (bottom):

```text
pick a1b2c3d feat: add search input component
reword e4f5g6h feat: wire up debounce logic
squash 7h8i9j0 wip: fix lint warning
fixup k1l2m3n oops: missing semicolon
drop p4q5r6s debug: temporary console log
```

| Command | Short | What It Does |
| :--- | :--- | :--- |
| `pick` | `p` | Keep commit as-is |
| `reword` | `r` | Keep changes, edit commit message |
| `squash` | `s` | Merge into previous commit AND edit combined message |
| `fixup` | `f` | Merge into previous commit silently (discard this message) |
| `drop` | `d` | Delete the commit completely |

## Watch Out: The Golden Rule of Rebasing

**Never rebase commits that exist on a shared public branch (like `main`) or that teammates already pulled.** Rebasing rewrites commit hashes; if two people hold different hashes for the "same" branch, Git creates duplicated commits and painful conflicts. Rebase *only* your private/feature branches.

## Practice

1. Create `feat/clean`, make 3 tiny commits (`"feat: add greeting"`, `"wip: fix typo"`, `"debug: temp log"`), then run `git rebase -i HEAD~3`.
2. Set the second commit to `fixup` and the third commit to `drop`, save and close the editor, and inspect `git log --oneline`.
3. Add a commit on `main`, switch back to `feat/clean`, run `git rebase main`, and view the linear graph with `git log --oneline --graph --all`.
