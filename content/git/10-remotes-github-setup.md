---
title: "10. Remotes & GitHub Setup"
order: 10
readTime: "8 min"
level: "Intermediate"
---

# Remotes & GitHub Setup

What actually happens under the hood when you run `git push`—and why does `git fetch` keep your local branches untouched while `git pull` immediately changes them?

## The Mental Model: Local Repo + Remote Bookmarks

Git is **distributed**: your laptop holds a complete repository, and GitHub simply hosts another copy you sync with on demand. A **remote** (conventionally named `origin`) is just a named URL bookmark, plus read-only tracking pointers like `origin/main` showing where GitHub stood the last time you synced.

## Authenticating with GitHub: SSH vs. HTTPS

GitHub no longer accepts account passwords over Git. Choose one of two secure authentication methods:

| Method | URL Format | Best For |
| :--- | :--- | :--- |
| **SSH Keys** | `git@github.com:user/repo.git` | Daily dev workstations (key-based, no prompts) |
| **HTTPS + PAT / GitHub CLI** | `https://github.com/user/repo.git` | Corporate firewalls blocking port 22, CI tokens |

```bash
# Generate a modern Ed25519 SSH key for GitHub
ssh-keygen -t ed25519 -C "asha@example.com"

# Test your SSH connection after adding ~/.ssh/id_ed25519.pub to GitHub
ssh -T git@github.com
```

## Connecting a Repo & Pushing

Link a local repository to an empty GitHub repo, then push with `-u` (`--set-upstream`) once so future `git push` and `git pull` calls know their target automatically.

```bash
# Link your local repo to GitHub as "origin"
git remote add origin git@github.com:asha/task-cli.git

# Verify remote URLs
git remote -v

# First push: publish main and link local main -> origin/main
git push -u origin main

# Push a newly created feature branch
git push -u origin feat/login
```

## `git fetch` vs. `git pull`

Understanding this difference prevents surprise merge conflicts:

- **`git fetch origin`**: Downloads new commits and updates `origin/main`, leaving your local `main` and working files completely untouched so you can inspect changes safely.
- **`git pull`**: Runs `git fetch` **followed immediately by** `git merge` (or `rebase`) into your current branch.

```bash
# Safe inspection: download remote updates without touching your branch
git fetch origin
git log --oneline main..origin/main

# Combine remote updates cleanly (prefer --ff-only or --rebase to avoid clutter)
git pull --ff-only
```

## Watch Out: Unsynced `origin/main`

Running `git status` alone does **not** talk to the internet—it only compares `main` against your cached `origin/main`. If a teammate pushed 10 commits an hour ago, `git status` still reports `"Your branch is up to date"` until you run `git fetch`.

## Practice

1. Create an empty repository on GitHub (without initializing a README there), then link an existing local Git repo with `git remote add origin <url>` and check `git remote -v`.
2. Push your `main` branch using `git push -u origin main` and refresh GitHub to confirm your commits appear.
3. Edit `README.md` directly in the GitHub web UI, commit it there, then run `git fetch origin` locally and inspect `git diff main origin/main` before merging with `git pull --ff-only`.
