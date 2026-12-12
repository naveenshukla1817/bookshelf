---
title: "20. Capstone: End-to-End Feature & CI Pipeline"
order: 20
readTime: "5 min"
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

## Key Takeaways

- A production OSS/team loop flows from syncing `upstream/main` and branching cleanly to resolving conflicts via `git rebase` and polishing commits with `rebase -i`.
- Use `git push --force-with-lease` when updating an already-pushed PR branch after a rebase—and avoid rewriting history once reviewers begin commenting on specific commits.
- Pairing local `.gitignore` and hooks with `.github/workflows/ci.yml` ensures every PR is automatically verified before merging.
- After merging, prune old feature branches, pull `main`, and tag releases with annotated SemVer tags (`v1.0.0`).

## Related Chapters

- [12. Forking & Open Source Workflow](/book/git/12-forking-open-source)
- [13. Rebasing & Interactive Rebase](/book/git/13-rebasing-interactive)
- [17. GitHub Actions CI/CD Basics](/book/git/17-github-actions-cicd)

## Practice

1. Set up a sample repository with `.github/workflows/ci.yml` running a test script and a `.gitignore` excluding `node_modules/` and `.env`.
2. Simulate a concurrent edit on `main`, develop a new feature on `feat/capstone` across 3 commits, rebase onto `main`, resolve the conflict, and clean the 3 commits into 1 via `git rebase -i`.
3. Push `feat/capstone`, open a PR on GitHub, verify the CI workflow turns green, merge the PR, clean up local/remote branches, and tag `v1.0.0`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Initialize the repository with `.gitignore` and `.github/workflows/ci.yml` on `main` first so every feature branch inherits both guardrails:

```bash
printf "node_modules/\n.env\n" > .gitignore
mkdir -p .github/workflows
cat <<'EOF' > .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: node --test
EOF
git add .gitignore .github/workflows/ci.yml
git commit -m "chore: add gitignore and CI workflow"
git push -u origin main
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

After making conflicting edits on `main` and 3 commits on `feat/capstone`, rebase onto `main`, resolve markers, continue, and squash the 3 commits into 1:

```bash
git switch feat/capstone
git rebase main
# Edit conflicted file to remove <<<<<<< / ======= / >>>>>>>, then:
git add <conflicted-file>
git rebase --continue

# Squash/fixup commits 2 and 3 into commit 1
git rebase -i HEAD~3
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Publish the polished branch, open and merge the PR once CI turns green, sync `main`, delete the branch, and publish an annotated `v1.0.0` tag:

```bash
git push -u origin feat/capstone
gh pr create --fill
# After CI passes and PR is merged on GitHub:
git switch main && git pull --ff-only
git branch -d feat/capstone
git tag -a v1.0.0 -m "Release v1.0.0: capstone feature"
git push origin v1.0.0
```

</details>
