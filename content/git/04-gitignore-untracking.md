---
title: "04. Ignoring Files & .gitignore"
order: 4
readTime: "4 min"
level: "Beginner"
---

# Ignoring Files & .gitignore

Why does adding `node_modules/` or `.env` to `.gitignore` suddenly fail to hide them if you already ran `git commit` on them once before?

## The Mental Model: Gatekeeper for Untracked Files Only

`.gitignore` is a **bouncer at the entrance**, not a shredder inside the club. It tells Git: *"Never suggest or stage these untracked files."* However, if a file is *already tracked* in Git's index, `.gitignore` does nothing—Git will continue tracking every edit to it until you explicitly remove it from the index.

## Writing Effective `.gitignore` Rules

Place a `.gitignore` file at your repository root (and commit it so every teammate shares the same exclusions).

```gitignore
# Dependencies & build artifacts (never commit generated code)
node_modules/
dist/
build/
__pycache__/
*.pyc

# Secrets & local environment config (huge security risk!)
.env
.env.local
*.pem

# OS & editor clutter
.DS_Store
Thumbs.db
.vscode/

# Exception: ignore all logs EXCEPT error-example.log
*.log
!error-example.log
```

| Pattern | Matches | Does Not Match |
| :--- | :--- | :--- |
| `*.log` | `app.log`, `logs/debug.log` | `log.txt` |
| `/build/` | Only root `build/` folder | `src/build/` |
| `dist/` | Any `dist/` directory anywhere | A file named `dist` |
| `!keep.log` | Re-includes `keep.log` | Files inside an ignored parent folder |

## Untracking Already-Committed Files

If you accidentally committed `.env` or `node_modules/`, adding them to `.gitignore` isn't enough. Remove them from Git's index **without deleting your local copy** using `--cached`:

```bash
# Untrack a file from Git while keeping it safely on disk
git rm --cached .env

# Untrack an entire directory recursively from Git's index
git rm -r --cached node_modules/

# Commit the removal + updated .gitignore together
git add .gitignore
git commit -m "chore: untrack .env and ignore dependencies"
```

## Watch Out: Deleting Secrets Only in the Latest Commit

If you committed an API key in `.env` and pushed it to GitHub, `git rm --cached .env` removes it from *future* snapshots—but the secret still lives in your commit history! Always **rotate/revoke any leaked secret immediately** if it was ever pushed to a remote repository.

## Key Takeaways

- `.gitignore` prevents **untracked** files (dependencies, build outputs, `.env` secrets, OS clutter) from appearing in `git status` or being staged accidentally.
- Rules in `.gitignore` do not affect files already tracked in Git's index.
- Use `git rm --cached <file>` (or `-r --cached` for folders) to untrack previously committed files while keeping them safely on disk.
- Removing a secret with `git rm --cached` only cleans *future* commits—if an API key was ever pushed, rotate/revoke it immediately.

## Related Chapters

- [02. Initializing & First Commits](/book/git/02-init-staging-commits)
- [19. Team Workflows & Repository Security](/book/git/19-team-workflows-security)
- [Packages & Project Structure (Python)](/book/python/packages-project-structure)

## Practice

1. Create a `.gitignore` file ignoring `*.log`, `.env`, and `dist/`, then create `debug.log` and `.env` and verify `git status` stays completely clean.
2. Accidentally commit a dummy file `secrets.txt`, add `secrets.txt` to `.gitignore`, and observe that edits to `secrets.txt` are *still* tracked.
3. Fix it cleanly using `git rm --cached secrets.txt`, confirm `secrets.txt` still exists on disk, and commit the index cleanup.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Write the patterns into `.gitignore` at the repo root; Git ignores matching untracked files immediately (only `.gitignore` itself appears untracked until committed):

```bash
printf "*.log\n.env\ndist/\n" > .gitignore
touch debug.log .env
mkdir dist && touch dist/bundle.js
git status   # debug.log, .env, and dist/ are hidden
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Once `secrets.txt` is committed to the index, adding its name to `.gitignore` has no retroactive effect:

```bash
echo "API_KEY=12345" > secrets.txt
git add secrets.txt && git commit -m "oops: commit secrets"
echo "secrets.txt" >> .gitignore
echo "API_KEY=67890" >> secrets.txt
git status   # Still shows: modified: secrets.txt
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`git rm --cached` removes the entry from Git's index while preserving the working file on disk:

```bash
git rm --cached secrets.txt
ls -la secrets.txt   # File is still present locally
git add .gitignore
git commit -m "chore: untrack secrets.txt and ignore it"
git status           # Clean!
```

</details>
