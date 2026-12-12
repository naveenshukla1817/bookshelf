---
title: "13. Rebasing & Interactive Rebase"
order: 13
readTime: "5 min"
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

```diagram
{
  "type": "graph",
  "title": "Merge Commit History vs. Rebased Linear History",
  "caption": "Merging joins diverged branches via a two-parent commit M; rebasing replays c3 and c5 onto c4 as new commits c3' and c5'.",
  "nodes": [
    { "id": "a1", "label": "c1", "x": 60, "y": 65, "tone": "default" },
    { "id": "a2", "label": "c2", "x": 155, "y": 65, "tone": "default" },
    { "id": "a4", "label": "c4", "x": 255, "y": 65, "tone": "default" },
    { "id": "a3", "label": "c3", "x": 255, "y": 135, "tone": "amber" },
    { "id": "aM", "label": "M", "sub": "merge commit", "x": 365, "y": 65, "tone": "amber" },
    { "id": "b1", "label": "c1", "x": 60, "y": 210, "tone": "default" },
    { "id": "b2", "label": "c2", "x": 155, "y": 210, "tone": "default" },
    { "id": "b4", "label": "c4", "x": 255, "y": 210, "tone": "default" },
    { "id": "b3", "label": "c3'", "sub": "new hash", "x": 360, "y": 210, "tone": "emerald" },
    { "id": "b5", "label": "c5'", "sub": "linear tip", "x": 465, "y": 210, "tone": "emerald" }
  ],
  "edges": [
    { "from": "a2", "to": "a1", "directed": true },
    { "from": "a4", "to": "a2", "directed": true },
    { "from": "a3", "to": "a2", "directed": true, "tone": "amber" },
    { "from": "aM", "to": "a4", "directed": true },
    { "from": "aM", "to": "a3", "directed": true, "tone": "amber" },
    { "from": "b2", "to": "b1", "directed": true },
    { "from": "b4", "to": "b2", "directed": true },
    { "from": "b3", "to": "b4", "directed": true, "tone": "accent" },
    { "from": "b5", "to": "b3", "directed": true, "tone": "accent" }
  ],
  "badges": [
    { "label": "Merge (2 parents)", "x": 365, "y": 25, "tone": "amber" },
    { "label": "Rebase (linear)", "x": 412, "y": 165, "tone": "emerald" }
  ]
}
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

## Key Takeaways

- `git rebase <target>` unplugs your feature branch commits and replays them sequentially onto the target branch tip with new SHA-1 hashes.
- Interactive rebase (`git rebase -i HEAD~N`) lets you clean local history before a PR using `pick`, `reword`, `squash`, `fixup`, and `drop`.
- If a rebase pauses on a conflict, resolve the file, run `git add <file>`, and continue with `git rebase --continue` (or cancel anytime with `git rebase --abort`).
- **Golden Rule**: Never rebase commits that have already been pushed to a shared public branch like `main`.

## Related Chapters

- [06. Merging & Fast-Forward vs 3-Way](/book/git/06-merging-fast-forward)
- [07. Resolving Merge Conflicts](/book/git/07-merge-conflicts)
- [14. Safe Shared Undo: Revert & Cherry-Pick](/book/git/14-revert-cherry-pick)

## Practice

1. Create `feat/clean`, make 3 tiny commits (`"feat: add greeting"`, `"wip: fix typo"`, `"debug: temp log"`), then run `git rebase -i HEAD~3`.
2. Set the second commit to `fixup` and the third commit to `drop`, save and close the editor, and inspect `git log --oneline`.
3. Add a commit on `main`, switch back to `feat/clean`, run `git rebase main`, and view the linear graph with `git log --oneline --graph --all`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Create the three sequential commits on `feat/clean` and launch interactive rebase over the last 3 commits:

```bash
git switch -c feat/clean
echo "hello" > greet.txt && git add greet.txt && git commit -m "feat: add greeting"
echo "hello!" > greet.txt && git add greet.txt && git commit -m "wip: fix typo"
echo "debug" > debug.tmp && git add debug.tmp && git commit -m "debug: temp log"
git rebase -i HEAD~3
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

In the interactive rebase todo list (oldest at top, newest at bottom), edit the verbs to fold the typo fix into the first commit and drop the debug commit:

```text
pick <hash1> feat: add greeting
fixup <hash2> wip: fix typo
drop <hash3> debug: temp log
```

Save and close the editor, then run `git log --oneline`—you will see a single clean `"feat: add greeting"` commit containing the typo fix and no `debug.tmp` file.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Rebasing `feat/clean` onto the updated `main` replays your single commit cleanly on top with zero merge commits:

```bash
git switch main
echo "new main work" > app.txt && git add app.txt && git commit -m "feat: update main"

git switch feat/clean
git rebase main
git log --oneline --graph --all
```

</details>
