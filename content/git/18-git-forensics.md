---
title: "18. Advanced Git Forensics"
order: 18
readTime: "4 min"
level: "Advanced"
---

# Advanced Git Forensics

When a subtle bug hides somewhere across 1,000 commits—or you need to fix a production hotfix without losing your place on a messy feature branch—how do senior engineers investigate at surgical speed?

## The Mental Model: Binary Search, Parallel Desks & Pickaxe History

Git isn't just a backup tool; its commit graph is a searchable database:

1. **`git bisect`**: Binary-searches history (`O(log N)`) to pinpoint the *exact* commit that broke something—finding the culprit among 1,024 commits in just **10 checks**.
2. **`git worktree`**: Checks out a second branch into a *separate folder* simultaneously, so you never have to stash mid-work.
3. **`git log -S` (Pickaxe)**: Searches across all commits for when a specific function name or string was added or deleted.

## Pinpointing Regressions with `git bisect`

Tell Git one known-good commit and one broken commit; Git checks out the midpoint repeatedly until only the guilty commit remains:

```bash
# Start binary search between broken HEAD and old working tag v1.2.0
git bisect start
git bisect bad HEAD
git bisect good v1.2.0

# Test the checked-out midpoint, then mark it good or bad
git bisect good   # or: git bisect bad

# Fully automated! Git runs your test script at each step automatically
git bisect run npm test

# Return cleanly to your original branch when finished
git bisect reset
```

## Working on Two Branches at Once with `git worktree`

Instead of stashing a half-built feature or running long `npm install` steps repeatedly when switching branches, mount a second working directory linked to the same `.git` database:

```bash
# Check out hotfix/billing into a sibling folder ../repo-hotfix
git worktree add ../repo-hotfix -b hotfix/billing main

# List all active worktrees
git worktree list

# Remove the temporary worktree folder cleanly after merging
git worktree remove ../repo-hotfix
```

## Finding Deleted Code with Pickaxe Search

When a function vanished months ago and `git blame` can't see deleted lines, `git log -S` searches diffs across time:

```bash
# Find every commit that added or removed "calculateDiscount"
git log -S "calculateDiscount" --oneline -p

# Search commit messages by keyword instead
git log --grep="rate limit" --oneline
```

## Watch Out: Forgetting `git bisect reset`

After `git bisect` prints `"a1b2c3d is the first bad commit"`, your repository is still in a detached `HEAD` bisect state! Always run `git bisect reset` before writing your fix so you don't accidentally commit on a detached commit.

## Key Takeaways

- `git bisect` performs an $O(\log N)$ binary search between a known `good` and `bad` commit—and `git bisect run <cmd>` automates finding the exact breaking commit.
- Always run `git bisect reset` when finished to exit the detached bisect state back to your branch.
- `git worktree add <path> -b <branch>` checks out a second branch in a sibling folder sharing the same `.git` database, avoiding stashes or repeated dependency installs.
- `git log -S "<symbol>"` (Pickaxe search) finds every commit that added or deleted a specific string across history, even after the file or function was removed.

## Related Chapters

- [03. Inspecting History & Diffs](/book/git/03-history-diffs-blame)
- [09. Stashing & Cleaning](/book/git/09-stashing-cleaning)
- [05. Streams, Pipes & Redirection (Linux)](/book/linux/05-streams-pipes-redirection)

## Practice

1. Create a repo with 8 sequential commits where commit #5 breaks a small test script; run `git bisect start`, mark `bad` and `good`, and let `git bisect run` identify commit #5 automatically.
2. Run `git bisect reset` and verify you are back on `main`.
3. Create a parallel folder with `git worktree add ../hotfix-dir -b hotfix/test`, inspect `git worktree list`, then clean it up with `git worktree remove ../hotfix-dir`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`git bisect run` treats exit code `0` as `good` and non-zero (except `125`) as `bad`, automatically isolating commit #5 in ~3 checks:

```bash
git bisect start
git bisect bad HEAD
git bisect good HEAD~7
git bisect run sh -c "grep -q 'OK' status.txt"
# Prints: <hash-of-commit-5> is the first bad commit
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Resetting clears the bisect state and restores `HEAD` to `main`:

```bash
git bisect reset
git branch   # * main
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`git worktree` lets you work in `../hotfix-dir` while leaving your primary working directory untouched, then removes the linked checkout cleanly:

```bash
git worktree add ../hotfix-dir -b hotfix/test
git worktree list
git worktree remove ../hotfix-dir
git branch -d hotfix/test
```

</details>
