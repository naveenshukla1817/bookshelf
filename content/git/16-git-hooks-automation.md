---
title: "16. Git Hooks & Local Automation"
order: 16
readTime: "4 min"
level: "Advanced"
---

# Git Hooks & Local Automation

How can your repository automatically block unformatted code, failing unit tests, or sloppy commit messages *before* the commit is even created?

## The Mental Model: Event Listeners Inside `.git/hooks`

Git ships with a built-in plugin system: whenever key events occur—like committing (`pre-commit`), validating a commit message (`commit-msg`), or pushing (`pre-push`)—Git checks `.git/hooks/` for an executable script with that name. If the script exits with a non-zero code (`exit 1`), Git **aborts** the action immediately.

## Writing a Raw `pre-commit` Hook

Inside any repository, `.git/hooks/` contains `.sample` templates. Removing `.sample` and marking a script executable activates it:

```bash
#!/bin/sh
# .git/hooks/pre-commit — block commits containing debug statements or failing tests

if git diff --cached --name-only | grep -q '\.py$'; then
  echo "Running pytest before commit..."
  pytest -q || exit 1
fi
```

Make it executable on macOS/Linux (or Git Bash on Windows):

```bash
chmod +x .git/hooks/pre-commit
```

| Hook Name | Fires When | Common Job |
| :--- | :--- | :--- |
| `pre-commit` | Right before commit snapshot is created | Formatters (`prettier`), linters, fast tests |
| `commit-msg` | After you save the commit message | Enforce Conventional Commits (`feat:`, `fix:`) |
| `pre-push` | Before `git push` uploads commits | Run slower integration test suites |

## Sharing Hooks Across a Team with Husky & `lint-staged`

Because `.git/hooks/` is **not tracked or pushed** by Git, raw hooks stay only on your laptop. Node/JS teams (and polyglot repos using `pre-commit` in Python) share hooks in version control using **Husky** + **`lint-staged`** so checks run *only* on staged files:

```bash
# Install Husky and lint-staged, then initialize .husky/
npm install -D husky lint-staged
npx husky init
```

```json
// package.json — run Prettier & ESLint only on staged files
{
  "lint-staged": {
    "*.{js,ts,tsx}": ["eslint --fix", "prettier --write"]
  }
}
```

```bash
# .husky/pre-commit
npx lint-staged
```

Pair this with `@commitlint/cli` in `.husky/commit-msg` to reject non-conventional commit messages locally in under a second.

## Watch Out: Overusing `--no-verify`

Passing `git commit --no-verify` skips all local hooks. While handy for an urgent local WIP branch, skipping hooks habitually defeats the safety net—and remember that **CI on GitHub must still verify everything**, because local hooks can always be bypassed.

## Key Takeaways

- Git hooks in `.git/hooks/` run custom scripts on lifecycle events (`pre-commit`, `commit-msg`, `pre-push`) and abort the Git command if they exit non-zero (`exit 1`).
- Because `.git/hooks/` is never committed to version control, teams share hooks in the repo using **Husky** + **`lint-staged`** (JS/TS) or **`pre-commit`** (Python/polyglot).
- Running formatters and linters via `lint-staged` keeps local checks fast by scanning only staged files.
- Because local hooks can be skipped with `--no-verify`, always mirror critical checks in server-side GitHub Actions CI.

## Related Chapters

- [17. GitHub Actions CI/CD Basics](/book/git/17-github-actions-cicd)
- [Tooling: Vite, ESLint & TypeScript (JavaScript)](/book/javascript/tooling-vite-eslint-ts)
- [15. Bash Scripting Basics (Linux)](/book/linux/15-bash-scripting-basics)

## Practice

1. Create `.git/hooks/pre-commit` in a test repo that scans staged files for the string `DO_NOT_COMMIT` and exits with `1` if found.
2. Stage a file containing `DO_NOT_COMMIT`, run `git commit -m "test"`, verify the commit is blocked, then remove the string and commit cleanly.
3. Set up `.husky/pre-commit` with `lint-staged` (or Python's `pre-commit` tool) in a sample project so formatting runs automatically on staged files.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check the staged diff (`git diff --cached`) so you only reject `DO_NOT_COMMIT` in files actually being committed, then mark the script executable:

```bash
cat <<'EOF' > .git/hooks/pre-commit
#!/bin/sh
if git diff --cached | grep -q "DO_NOT_COMMIT"; then
  echo "Error: Remove DO_NOT_COMMIT before committing."
  exit 1
fi
EOF
chmod +x .git/hooks/pre-commit
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

With the hook active, the first `git commit` aborts with exit code 1 and creates no commit; removing the marker lets the commit succeed:

```bash
echo "// DO_NOT_COMMIT" > test.js
git add test.js
git commit -m "test"   # Blocked by pre-commit hook!

echo "// clean" > test.js
git add test.js
git commit -m "feat: add clean test.js"   # Succeeds
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Install Husky and `lint-staged`, configure file patterns in `package.json`, and invoke `npx lint-staged` from `.husky/pre-commit`:

```bash
npm install -D husky lint-staged prettier
npx husky init
echo "npx lint-staged" > .husky/pre-commit
```

Add to `package.json`:

```json
{
  "lint-staged": {
    "*.{js,ts,md}": ["prettier --write"]
  }
}
```

</details>
