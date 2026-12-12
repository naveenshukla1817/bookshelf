---
title: "17. GitHub Actions CI/CD Basics"
order: 17
readTime: "5 min"
level: "Advanced"
---

# GitHub Actions CI/CD Basics

How do repositories automatically spin up fresh cloud runners, install dependencies, and report a green checkmark or red X on every Pull Request within seconds of `git push`?

## The Mental Model: YAML Pipelines Triggered by Git Events

**GitHub Actions** turns `.github/workflows/*.yml` files in your repository into automated cloud robots. Whenever a Git event fires (`push` to `main` or `pull_request`), GitHub boots a clean virtual machine, checks out your code, and executes your defined **jobs** and **steps**.

- **Workflow**: A `.yml` file in `.github/workflows/`.
- **Event (`on:`)**: What triggers the run (`push`, `pull_request`, `workflow_dispatch`).
- **Job**: A sequence of steps running on one machine (`ubuntu-latest`).
- **Step**: A single shell command (`run:`) or reusable marketplace action (`uses:`).

```diagram
{
  "type": "flow",
  "title": "GitHub Actions CI/CD Event Pipeline",
  "caption": "Every push or pull_request boots a clean runner VM that checks out code, restores cached dependencies, runs tests, and reports PR status.",
  "nodes": [
    { "label": "Git Event", "sub": "push / pull_request", "tone": "default" },
    { "label": "Ubuntu Runner", "sub": "Fresh cloud VM", "tone": "accent" },
    { "label": "Checkout & Cache", "sub": "actions/checkout@v4", "tone": "default" },
    { "label": "Build & Test", "sub": "npm ci && npm test", "tone": "amber" },
    { "label": "PR Status Check", "sub": "Green pass or red X", "tone": "emerald" }
  ],
  "edges": ["triggers", "boots", "installs", "reports"]
}
```

## Writing Your First CI Workflow

Create `.github/workflows/ci.yml` to lint, test, and cache dependencies automatically on every push and Pull Request:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      # 1. Clone the repository commit onto the runner
      - name: Checkout code
        uses: actions/checkout@v4

      # 2. Install Node.js and cache npm dependencies automatically
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"

      # 3. Clean reproducible install (faster & stricter than npm install)
      - name: Install dependencies
        run: npm ci

      # 4. Run linter and test suite
      - name: Lint and test
        run: |
          npm run lint
          npm test
```

## Caching & Matrix Builds

Built-in caching (`cache: "npm"` or `actions/cache@v4`) cuts install time from minutes to seconds. You can also test multiple language versions simultaneously using `strategy.matrix`:

| Workflow Keyword | Purpose | Example |
| :--- | :--- | :--- |
| `uses:` | Run a prebuilt community/official action | `actions/checkout@v4` |
| `run:` | Execute shell commands on the runner | `pytest --cov` |
| `needs:` | Wait for another job to succeed first | `deploy` needs `test` |
| `secrets.TOKEN` | Inject encrypted API keys safely | Never hardcode in YAML |

## Watch Out: YAML Indentation & Unpinned Actions

YAML is strictly space-indented (never use tabs!), and a single misaligned hyphen breaks the workflow. Also watch out for forgetting `npm ci` (which respects `package-lock.json`) or accidentally printing `${{ secrets.* }}` inside debug `echo` statements.

## Key Takeaways

- GitHub Actions executes YAML workflows inside `.github/workflows/` on clean cloud runners whenever `push` or `pull_request` events occur.
- Use `actions/checkout@v4`, language setup actions with dependency caching (`cache: "npm"`), and `npm ci` for fast, reproducible builds.
- Store API keys and deploy tokens in encrypted repository secrets (`secrets.*`) and never echo them in logs.
- Use `needs:` to chain deployment jobs so deploys only run after lint and test jobs pass.

## Related Chapters

- [11. Pull Requests & Code Review](/book/git/11-pull-requests-reviews)
- [16. Git Hooks & Local Automation](/book/git/16-git-hooks-automation)
- [19. Containers & Deployment (REST APIs)](/book/rest-apis/19-containers-deployment)

## Practice

1. Create `.github/workflows/ci.yml` in a GitHub repo with `actions/checkout@v4` and a step running your project's test command (or a simple script check).
2. Push the workflow on a feature branch, open a Pull Request, and watch the **Checks** tab turn green.
3. Intentionally break a test on the branch, push again, and observe GitHub Actions flagging the failing step in the PR.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Place a minimal, space-indented workflow file at `.github/workflows/ci.yml`:

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run verification
        run: test -f README.md
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Commit the YAML file on a feature branch, push it, and open a PR—GitHub automatically detects `.github/workflows/ci.yml` and runs `verify` under the PR's **Checks** tab:

```bash
git switch -c chore/add-ci
git add .github/workflows/ci.yml
git commit -m "ci: add basic verification workflow"
git push -u origin chore/add-ci
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

If you change the check to fail (e.g., `run: exit 1` or a failing unit test) and push another commit to `chore/add-ci`, GitHub marks the check with a red **X** and blocks merging if branch protection requires status checks.

```bash
# Replace verification step with a failing assertion, commit, and push
git commit -am "test: trigger failing CI check"
git push
```

</details>
