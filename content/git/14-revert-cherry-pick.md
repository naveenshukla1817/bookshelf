---
title: "14. Safe Shared Undo: Revert & Cherry-Pick"
order: 14
readTime: "4 min"
level: "Advanced"
---

# Safe Shared Undo: Revert & Cherry-Pick

Once a buggy commit has already been pushed to `main` and pulled by your entire team, why is `git reset` dangerous—and how do you undo or copy specific commits safely?

## The Mental Model: Moving Forward Instead of Rewriting Past

On shared branches, history is an **append-only ledger**. Instead of erasing an old commit (which breaks everyone else's clone), **`git revert`** creates a *brand-new commit* whose changes are the exact inverse of the bad commit.

And when you only need *one* critical bugfix commit from another branch without merging the entire unfinished feature, **`git cherry-pick`** plucks just that commit and replays it onto your current branch.

## Safely Undoing Shared Commits with `git revert`

Use `git revert` whenever a mistake is already on `main` or any shared branch:

```bash
# Find the bad commit hash in history
git log --oneline -n 10

# Create a new commit that cleanly undoes commit 8a9b0c1
git revert 8a9b0c1

# Undo a merge commit (must specify -m 1 to keep main's parent line)
git revert -m 1 4f5e6d7

# Revert without immediately committing (stage changes so you can inspect/tweak)
git revert --no-commit 8a9b0c1
```

## Copying One Commit with `git cherry-pick`

Suppose a hotfix commit `c3d4e5f` was accidentally committed on `feat/v2`, but production `main` needs that exact fix right now:

```bash
# Switch to the branch that needs the single commit
git switch main

# Replay commit c3d4e5f onto main (creates a new commit hash with -x reference)
git cherry-pick -x c3d4e5f
```

| Tool | Use On Shared Branch? | Rewrites History? | Purpose |
| :--- | :--- | :--- | :--- |
| `git reset` | **No** (local only) | Yes | Rewind unpushed local commits |
| `git revert` | **Yes** (safe!) | No (adds inverse commit) | Undo a pushed commit cleanly |
| `git cherry-pick` | **Yes** | No (adds copied commit) | Copy one specific commit here |

## Force Pushing Safely: `--force-with-lease`

When you *do* rebase your own unpushed/PR feature branch after already pushing it once, normal `git push` rejects the rewritten history. Never use raw `git push --force`, which blindly overwrites commits a teammate might have pushed to your PR branch. Use `--force-with-lease`:

```bash
# Aborts automatically if the remote branch moved unexpectedly since your last fetch
git push --force-with-lease
```

## Watch Out: Reverting and Later Re-Merging

If you `git revert` a feature merge on `main` and later try to merge that *same* feature branch again without reverting the revert, Git skips the original commits because they are already in `main`'s ancestry! Either revert the revert commit first or fix forward on a fresh branch.

## Key Takeaways

- On shared branches, never rewrite history with `git reset`; use `git revert <hash>` to add a brand-new inverse commit that preserves the append-only ledger.
- When reverting a merge commit, pass `-m 1` so Git knows to keep the mainline parent (`main`) rather than the merged feature branch.
- `git cherry-pick -x <hash>` copies one specific commit from another branch onto your current branch while recording its original hash.
- When updating an already-pushed personal PR branch after a rebase, always use `git push --force-with-lease` instead of raw `--force`.

## Related Chapters

- [08. Undoing Mistakes Locally](/book/git/08-undoing-mistakes)
- [13. Rebasing & Interactive Rebase](/book/git/13-rebasing-interactive)
- [19. Team Workflows & Repository Security](/book/git/19-team-workflows-security)

## Practice

1. Make three commits on `main`, then undo the *middle* commit safely using `git revert <hash>` and inspect `git log --oneline` and `git show HEAD`.
2. Create a branch `feat/experimental`, make two commits (one bugfix, one unfinished UI change), switch back to `main`, and bring over *only* the bugfix with `git cherry-pick <hash>`.
3. Practice pushing a rebased personal feature branch to a test remote using `git push --force-with-lease`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`git revert` creates a fourth commit that inverses only the diff introduced by the second commit, leaving commits 1 and 3 intact:

```bash
git log --oneline -n 3     # Copy the hash of the middle commit, e.g. 7c3a91b
git revert 7c3a91b --no-edit
git log --oneline -n 4
git show HEAD              # Shows the exact inverse diff
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Grab the bugfix commit's hash from `feat/experimental` and replay only that commit onto `main` with `-x` to reference the source:

```bash
git switch -c feat/experimental
echo "fix=true" > bugfix.txt && git add bugfix.txt && git commit -m "fix: resolve null check"
git log --oneline -n 1     # Note the bugfix hash, e.g. a1b2c3d
echo "wip ui" > ui.txt && git add ui.txt && git commit -m "wip: partial UI"

git switch main
git cherry-pick -x a1b2c3d
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

After pushing a personal branch once and then rewriting it locally with `git rebase -i`, `--force-with-lease` updates the remote only if nobody else pushed new commits in the meantime:

```bash
git push -u origin feat/my-pr
git rebase -i HEAD~2
git push --force-with-lease
```

</details>
