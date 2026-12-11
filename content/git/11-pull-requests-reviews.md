---
title: "11. Pull Requests & Code Review"
order: 11
readTime: "7 min"
level: "Intermediate"
---

# Pull Requests & Code Review

Why do experienced teams refuse to push directly to `main` even on tiny bug fixes—and how does a great Pull Request cut review time in half?

## The Mental Model: A Proposal Before Merging

A **Pull Request (PR)** is not a Git command—it is a GitHub collaboration workflow around a feature branch. Instead of silently merging code into `main`, you publish a branch (`feat/search`), open a discussion thread comparing `feat/search` against `main`, run automated checks, gather feedback, and only merge once approved.

## The Feature Branch Workflow

Keep `main` deployable at all times by isolating every task on its own short-lived branch:

```bash
# 1. Start from an up-to-date main branch
git switch main
git pull --ff-only

# 2. Branch out for a single focused task
git switch -c feat/password-reset

# 3. Work in small, logical commits, then push your branch
git push -u origin feat/password-reset
```

Once pushed, GitHub prints a direct URL to open your PR—or you can open it straight from the terminal with the GitHub CLI (`gh pr create`).

## Writing Crisp PR Descriptions & Handling Reviews

Reviewers spend minutes understanding *why* your code exists before checking *how* it works. Structure every PR description clearly:

- **What**: 1–2 sentences summarizing the change.
- **Why**: Link the issue (`Closes #42`) and explain the problem.
- **How Tested**: Exact tests run or screenshots/recordings for UI changes.

When reviewers request changes, simply add follow-up commits on the *same* branch and push—GitHub updates the open PR automatically:

```bash
# Address review feedback on your feature branch
git add src/auth.py tests/test_auth.py
git commit -m "fix: handle expired reset tokens per review"
git push
```

## Choosing a GitHub Merge Strategy

When your PR is green and approved, GitHub offers three merge buttons:

| Merge Button | History Result | Best Used When... |
| :--- | :--- | :--- |
| **Create a merge commit** | Keeps all branch commits + merge node | You want full branch topology preserved |
| **Squash and merge** | Combines all PR commits into 1 clean commit on `main` | Feature branches have noisy `"fix typo"` commits |
| **Rebase and merge** | Replays each PR commit linearly onto `main` | Every PR commit is already atomic and clean |

## Watch Out: Giant, Unreviewable Pull Requests

Opening a 1,500-line PR touching 40 files guarantees rubber-stamp reviews (`"LGTM"` without reading) and hidden bugs. Aim for focused PRs under ~300 lines of logic, and stack or split unrelated refactors into separate PRs.

## Practice

1. Create a branch `docs/contributing`, add a short `CONTRIBUTING.md`, push it, and open a Pull Request against `main` on GitHub.
2. Practice adding a second commit on `docs/contributing` and pushing it—watch the open PR update live with the new commit.
3. Merge the PR using **Squash and merge**, delete the remote branch on GitHub, and sync locally with `git switch main && git pull && git branch -d docs/contributing`.
