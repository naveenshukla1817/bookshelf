---
title: "16. Git Hooks & Local Automation"
order: 16
readTime: "8 min"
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

## Practice

1. Create `.git/hooks/pre-commit` in a test repo that scans staged files for the string `DO_NOT_COMMIT` and exits with `1` if found.
2. Stage a file containing `DO_NOT_COMMIT`, run `git commit -m "test"`, verify the commit is blocked, then remove the string and commit cleanly.
3. Set up `.husky/pre-commit` with `lint-staged` (or Python's `pre-commit` tool) in a sample project so formatting runs automatically on staged files.
