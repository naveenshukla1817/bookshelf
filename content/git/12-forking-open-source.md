---
title: "12. Forking & Open Source Workflow"
order: 12
readTime: "8 min"
level: "Intermediate"
---

# Forking & Open Source Workflow

How can millions of developers contribute Pull Requests to projects like React or Linux when none of them have permission to run `git push` to the original repository?

## The Mental Model: Two Remotes (`origin` vs. `upstream`)

Because you don't have write access to someone else's repo, you **fork** it on GitHub—creating your own server-side copy under your account. Locally, you connect to **both** repositories:

- **`origin`**: *Your* fork on GitHub (you can push freely here).
- **`upstream`**: The *original* maintainer's repository (read-only for you; used to pull fresh updates).

```text
[upstream repo]  --(git fetch upstream)-->  [Your Laptop]  --(git push origin)-->  [Your Fork]
       ^                                                                                  |
       +---------------------------- Open Pull Request on GitHub -------------------------+
```

## Setting Up a Fork Locally

After clicking **Fork** on GitHub, clone *your* fork, then immediately register the original repo as `upstream`:

```bash
# 1. Clone YOUR fork (sets origin automatically)
git clone git@github.com:asha/awesome-oss.git
cd awesome-oss

# 2. Add the original project as "upstream"
git remote add upstream git@github.com:org/awesome-oss.git

# 3. Verify both remotes (tip: disable accidental pushes to upstream)
git remote set-url --push upstream DISABLE
git remote -v
```

## Syncing a Stale Fork & Opening a Clean PR

Never work directly on your fork's `main` branch! Keep your `main` as a clean mirror of `upstream/main`, and build every PR on its own dedicated branch:

```bash
# 1. Fetch latest commits from the original project
git fetch upstream

# 2. Fast-forward your local main to match upstream/main
git switch main
git merge --ff-only upstream/main

# 3. Update your fork's main on GitHub too
git push origin main

# 4. Branch cleanly from updated main for your contribution
git switch -c fix/readme-typo
# ... edit, test, and commit ...
git push -u origin fix/readme-typo
```

## Open-Source PR Etiquette

- Read `CONTRIBUTING.md` and run the full test suite before opening a PR.
- Keep your diff strictly scoped to the issue—never reformat unrelated files.
- If maintainers haven't replied in a week, a polite ping is fine; remember most OSS maintainers volunteer their time.

## Watch Out: Developing on Your Fork's `main` Branch

If you commit directly to your fork's `main` branch and open a PR from it, you won't be able to start a second independent PR without mixing both features together—and syncing `upstream/main` will cause ugly merge conflicts. Always branch off a clean `main`.

## Practice

1. Fork any small public sandbox repository (or a second repo you own), clone your fork, and configure `upstream` pointing to the original repo.
2. Run `git remote -v` and `git remote set-url --push upstream DISABLE` to verify you cannot push to `upstream` by mistake.
3. Sync `main` with `upstream/main`, create a branch `docs/practice`, commit a tiny improvement, and push it to `origin`.
