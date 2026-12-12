---
title: "11. Pull Requests & Code Review"
order: 11
readTime: "5 min"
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

```diagram
{
  "type": "flow",
  "title": "Pull Request & Code Review Cycle",
  "caption": "Focused feature branches pass through automated CI checks and peer review iterations before merging cleanly into main.",
  "nodes": [
    { "label": "Feature Branch", "sub": "Small atomic commits", "tone": "default" },
    { "label": "Open PR", "sub": "What, Why, How tested", "tone": "accent" },
    { "label": "CI & Review", "sub": "Checks + feedback", "tone": "amber" },
    { "label": "Fixup Commits", "sub": "Push updates to PR", "tone": "default" },
    { "label": "Approved", "sub": "Green checks + LGTM", "tone": "emerald" },
    { "label": "Merge to main", "sub": "Squash / Rebase / Merge", "tone": "emerald" }
  ],
  "edges": ["git push", "CI runs", "changes?", "re-check", "merge"]
}
```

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

## Key Takeaways

- A **Pull Request** wraps a feature branch in collaborative review, automated CI status checks, and discussion before changes reach `main`.
- Structure PR descriptions around **What** changed, **Why** it matters (linking issues), and **How** it was tested to speed up reviews.
- Address review feedback by committing and pushing to the *same* branch—GitHub updates the open PR automatically.
- Choose **Merge commit**, **Squash and merge**, or **Rebase and merge** based on whether your team wants branch bubbles or linear commit history.

## Related Chapters

- [10. Remotes & GitHub Setup](/book/git/10-remotes-github-setup)
- [12. Forking & Open Source Workflow](/book/git/12-forking-open-source)
- [17. GitHub Actions CI/CD Basics](/book/git/17-github-actions-cicd)

## Practice

1. Create a branch `docs/contributing`, add a short `CONTRIBUTING.md`, push it, and open a Pull Request against `main` on GitHub.
2. Practice adding a second commit on `docs/contributing` and pushing it—watch the open PR update live with the new commit.
3. Merge the PR using **Squash and merge**, delete the remote branch on GitHub, and sync locally with `git switch main && git pull && git branch -d docs/contributing`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Sync `main` first, branch cleanly, commit `CONTRIBUTING.md`, push with `-u`, and open the PR via `gh pr create` or the GitHub URL printed in your terminal:

```bash
git switch main && git pull --ff-only
git switch -c docs/contributing
echo "# Contributing\n\nOpen focused PRs under 300 lines." > CONTRIBUTING.md
git add CONTRIBUTING.md && git commit -m "docs: add contributing guide"
git push -u origin docs/contributing
gh pr create --fill
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Pushing another commit to the same remote branch automatically appends it to the open PR timeline:

```bash
echo "\nRun tests before pushing." >> CONTRIBUTING.md
git add CONTRIBUTING.md
git commit -m "docs: mention running tests before push"
git push
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

After clicking **Squash and merge** and deleting the remote branch on GitHub, fetch/prune locally, pull the squashed commit into `main`, and remove the local branch (`-D` may be needed if squash created a new commit hash):

```bash
git switch main
git pull --ff-only
git branch -d docs/contributing   # Or -D if squashed onto main
```

</details>
