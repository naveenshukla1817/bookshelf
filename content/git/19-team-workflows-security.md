---
title: "19. Team Workflows & Repository Security"
order: 19
readTime: "4 min"
level: "Advanced"
---

# Team Workflows & Repository Security

What separates a hobby repo where anyone can force-push over `main` from a production repository hardened against broken deploys, leaked API keys, and spoofed commits?

## The Mental Model: Branching Strategy + Server Guardrails

Git gives every developer total local power, so teams enforce **guardrails at the remote**. Choosing the right branching model keeps releases predictable, while GitHub branch protection rules and commit signing ensure nothing unreviewed or unverified reaches production.

## Trunk-Based Development vs. GitFlow

| Dimension | Trunk-Based Development | GitFlow |
| :--- | :--- | :--- |
| **Core Branches** | `main` + short-lived feature branches (hours/days) | `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` |
| **Merge Cadence** | Continuous (multiple merges per day) | Scheduled release cycles |
| **Best For** | SaaS web apps, CI/CD teams, continuous delivery | Versioned mobile/desktop software with parallel releases |
| **Risk** | Requires solid automated tests & feature flags | Long-lived branches cause heavy merge conflicts |

Most modern web and cloud teams default to **Trunk-Based Development**: keep `main` always releasable, merge small PRs behind feature flags, and deploy continuously.

## Hardening `main` with Branch Protection Rules

In GitHub (**Settings → Rules / Branch protection**), lock down `main` so even repository admins follow the safety pipeline:

- **Require a Pull Request before merging** (at least 1–2 approvals + `CODEOWNERS` review for sensitive paths).
- **Require status checks to pass** (CI lint & test jobs must be green).
- **Block force pushes and branch deletions** on `main`.
- **Require linear history** (pairs naturally with Squash or Rebase merges).

## Secret Scanning & Signed Commits

Git commits record whatever `user.email` you configure—anyone *could* impersonate another author locally unless commits are cryptographically signed with **SSH or GPG keys** (showing a green **Verified** badge on GitHub).

```bash
# Sign commits with your existing GitHub SSH key (Git 2.34+)
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true

# Verify commit signatures in your log
git log --show-signature -n 3
```

Enable GitHub **Secret Scanning & Push Protection** so GitHub automatically blocks `git push` if a commit contains AWS keys, Stripe tokens, or GitHub PATs before the secret ever lands remotely.

## Watch Out: Relying Only on `.gitignore` for Security

`.gitignore` stops *you* from staging `.env`, but it doesn't protect a team if someone uses `git add -f` or hardcodes a token in `config.js`. Combine GitHub Push Protection with server-side branch rules as your defense-in-depth.

## Key Takeaways

- **Trunk-Based Development** keeps `main` always releasable with short-lived branches and CI/CD, whereas **GitFlow** suits scheduled multi-version release trains.
- GitHub **Branch Protection Rules** enforce server-side guardrails: required PR approvals (`CODEOWNERS`), green CI status checks, and blocked force pushes on `main`.
- Signing commits with SSH (`gpg.format ssh`) or GPG keys proves author identity cryptographically and earns a **Verified** badge on GitHub.
- Enable **Secret Scanning & Push Protection** on GitHub as defense-in-depth so leaked API keys are blocked before landing in remote history.

## Related Chapters

- [11. Pull Requests & Code Review](/book/git/11-pull-requests-reviews)
- [14. Safe Shared Undo: Revert & Cherry-Pick](/book/git/14-revert-cherry-pick)
- [19. Server Security & Hardening (Linux)](/book/linux/19-server-security-hardening)

## Practice

1. Configure SSH commit signing locally (`gpg.format ssh`, `commit.gpgsign true`) and add your public key as a **Signing Key** in GitHub Settings.
2. Make a commit, push a branch, and verify the **Verified** badge appears next to your commit on GitHub.
3. Enable a branch protection rule on `main` in a test repo requiring PRs and status checks before merging.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Point Git 2.34+ at your Ed25519 public key and enable automatic signing, then upload `~/.ssh/id_ed25519.pub` under **GitHub → Settings → SSH and GPG keys → New SSH key (Key type: Signing Key)**:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Create a signed commit, confirm the signature locally with `--show-signature`, and push to inspect the green **Verified** badge on GitHub:

```bash
git switch -c chore/signed-test
git commit --allow-empty -m "chore: verify SSH commit signing"
git log --show-signature -n 1
git push -u origin chore/signed-test
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

On GitHub, open **Settings → Branches → Add branch protection rule**, set the pattern to `main`, and check **Require a pull request before merging** and **Require status checks to pass before merging** (plus **Do not allow bypassing the above settings** if testing as repo owner).

</details>
