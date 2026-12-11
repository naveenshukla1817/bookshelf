---
title: "20. Capstone: End-to-End Feature & CI Pipeline"
order: 20
readTime: "10 min"
level: "Advanced"
---

# Capstone: End-to-End Feature & CI Pipeline

How do every single Git skill and GitHub guardrail—forking, branching, conflict resolution, interactive rebasing, Pull Requests, and CI—fit together in a real-world engineering workflow?

## The Mental Model: The Complete Contribution Loop

Individual commands are easy to memorize; true fluency comes from flowing smoothly through the full lifecycle of a real feature from fork to green production merge without panicking when `upstream/main` moves underneath you.

```text
Fork & Sync upstream/main
        │
        ▼
Create feat/slugify branch ──▶ Make iterative commits ──▶ Upstream updates!
        │                                                       │
        └──────────────────────▶ Rebase & resolve conflict ◀────┘
                                        │
                                        ▼
                        Interactive rebase cleanup (fixup/reword)
                                        │
                                        ▼
                      Push (--force-with-lease) ──▶ Open PR ──▶ CI Green ──▶ Merge & Tag!
```

## Phase 1: Fork, Sync & Build on a Feature Branch

Clone your fork, wire up `upstream`, sync `main`, and start your feature cleanly:

```bash
git clone git@github.com:asha/text-utils.git
cd text-utils
git remote add upstream git@github.com:org/text-utils.git

git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main

# Start isolated feature work
git switch -c feat/slugify
```

Work in small commits as you iterate—for example adding `slugify()`, writing tests, and fixing a lint typo along the way.

## Phase 2: Rebase Over Upstream Updates & Clean History

While you worked, a teammate merged a change to `upstream/main` touching the same exports file. Sync and replay cleanly:

```bash
# 1. Fetch latest upstream changes and rebase your branch onto them
git fetch upstream
git rebase upstream/main

# 2. If a conflict pauses the rebase: edit the file, strip markers, and continue
git add src/index.js
git rebase --continue

# 3. Squash noisy "fix lint" commits into one crisp commit before review
git rebase -i HEAD~3
```

## Phase 3: Push, Pass CI, Merge & Tag a Release

Push your polished branch, verify GitHub Actions CI passes, and merge cleanly:

```bash
# Publish your branch (use --force-with-lease if updating an already-pushed PR)
git push -u origin feat/slugify

# Open PR via GitHub CLI (or GitHub web UI)
gh pr create --title "feat: add slugify helper with tests" \
  --body "Adds URL-safe slugify utility and unit tests. Closes #18."
```

Once `.github/workflows/ci.yml` passes all lint and test checks and a reviewer approves, merge the PR, sync your local `main`, delete the old branch, and tag the release:

```bash
git switch main
git pull --ff-only upstream main
git branch -d feat/slugify
git tag -a v1.1.0 -m "Release v1.1.0: slugify helper"
git push origin main v1.1.0
```

## Watch Out: Rebasing *After* Reviewers Start Commenting

Interactive rebasing is great *before* opening a PR (or right before final squash). Once reviewers start commenting on specific commits in an active PR, avoid rewriting history mid-review—push small fixup commits instead so reviewers can view incremental diffs easily.

## Practice

1. Set up a sample repository with `.github/workflows/ci.yml` running a test script and a `.gitignore` excluding `node_modules/` and `.env`.
2. Simulate a concurrent edit on `main`, develop a new feature on `feat/capstone` across 3 commits, rebase onto `main`, resolve the conflict, and clean the 3 commits into 1 via `git rebase -i`.
3. Push `feat/capstone`, open a PR on GitHub, verify the CI workflow turns green, merge the PR, clean up local/remote branches, and tag `v1.0.0`.
