---
title: "07. Resolving Merge Conflicts"
order: 7
readTime: "4 min"
level: "Intermediate"
---

# Resolving Merge Conflicts

Why does Git suddenly halt a merge with scary `CONFLICT` messages—and what do those `<<<<<<<`, `=======`, and `>>>>>>>` markers actually mean?

## The Mental Model: Git Refuses to Guess

Git merges changes automatically whenever two branches edit *different files* or *different sections* of the same file. A **merge conflict** only happens when both branches modified the **exact same lines** (or one deleted a file the other edited). Rather than silently overwriting someone's work, Git pauses and asks a human to decide.

## Reading Conflict Markers

When a conflict occurs, Git writes both competing versions directly into the affected file wrapped in three markers:

```javascript
function getTimeoutMs() {
<<<<<<< HEAD
  return 5000; // bumped for slow mobile networks on main
=======
  return 3000; // tightened for fast API retries on feat/retry
>>>>>>> feat/retry
}
```

- Everything between `<<<<<<< HEAD` and `=======` is **your current branch** (`main`).
- Everything between `=======` and `>>>>>>> feat/retry` is **the incoming branch**.

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Anatomy of Git Merge Conflict Markers",
  "caption": "Git inserts competing changes into the conflicted file between <<<<<<<, =======, and >>>>>>> markers so you can decide the final code.",
  "items": [
    { "label": "Conflicted File", "sub": "Marked unmerged in index", "tone": "default" },
    { "label": "<<<<<<< HEAD", "sub": "Current branch (ours)", "tone": "emerald" },
    { "label": "=======", "sub": "Divider line", "tone": "amber" },
    { "label": ">>>>>>> feat", "sub": "Incoming (theirs)", "tone": "rose" }
  ]
}
```

## Step-by-Step Resolution Workflow

Solving a conflict is simply editing the file to its final correct state, removing all marker lines, staging it, and committing.

```bash
# 1. Inspect which files have conflicts ("both modified")
git status

# 2. Open the file in your editor, choose/combine the code, and DELETE all
#    <<<<<<<, =======, and >>>>>>> lines!

# 3. Mark the conflict as resolved by staging the cleaned file
git add config.js

# 4. Complete the merge commit (Git pre-fills the merge message)
git commit

# Emergency exit: abort the entire merge and return cleanly to pre-merge state
git merge --abort
```

| Conflict Helper | Meaning |
| :--- | :--- |
| `git status` | Lists every `Unmerged paths` file needing resolution |
| `git checkout --ours <file>` | Keep 100% of current branch's version for that file |
| `git checkout --theirs <file>` | Keep 100% of incoming branch's version for that file |
| `git merge --abort` | Cancel the merge completely if things look messy |

## Watch Out: Leaving Conflict Markers in Code

If you stage and commit a file while `<<<<<<<` or `>>>>>>>` lines are still inside it, Git happily commits the broken syntax! Always run your tests or search for `<<<<<<<` before running `git commit` after a conflict.

## Key Takeaways

- Merge conflicts happen only when two branches modify the **exact same lines** (or delete vs. edit the same file), and Git pauses rather than guessing.
- Code between `<<<<<<< HEAD` and `=======` belongs to your current branch (`ours`), while code between `=======` and `>>>>>>> <branch>` comes from the incoming branch (`theirs`).
- Resolve conflicts by editing the file to its final desired state, deleting **all** conflict marker lines, running `git add <file>`, and finishing with `git commit`.
- Run `git merge --abort` anytime during a conflicted merge to cleanly return to the pre-merge state.

## Related Chapters

- [06. Merging & Fast-Forward vs 3-Way](/book/git/06-merging-fast-forward)
- [13. Rebasing & Interactive Rebase](/book/git/13-rebasing-interactive)
- [11. Pull Requests & Code Review](/book/git/11-pull-requests-reviews)

## Practice

1. On `main`, set `PORT = 3000` on line 1 of `config.txt` and commit; on a new branch `feat/port`, change line 1 of `config.txt` to `PORT = 8080` and commit.
2. Switch to `main`, run `git merge feat/port` to trigger a real conflict, and inspect `git status` and `config.txt`.
3. Resolve `config.txt` cleanly to `PORT = 8080`, remove all markers, run `git add config.txt`, and finish with `git commit`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Commit different values on the exact same line across `main` and `feat/port` so a 3-way merge cannot auto-resolve:

```bash
echo "PORT = 3000" > config.txt
git add config.txt && git commit -m "chore: set default port 3000"

git switch -c feat/port
echo "PORT = 8080" > config.txt
git add config.txt && git commit -m "feat: switch port to 8080"
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Merging `feat/port` back into `main` pauses with `CONFLICT (content): Merge conflict in config.txt`, and `git status` lists `both modified: config.txt`:

```bash
git switch main
git merge feat/port
git status
cat config.txt
# Shows <<<<<<< HEAD / PORT = 3000 / ======= / PORT = 8080 / >>>>>>> feat/port
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Overwrite `config.txt` with the chosen content (no markers remaining), stage it to mark the conflict resolved, and complete the merge commit:

```bash
echo "PORT = 8080" > config.txt
git add config.txt
git commit --no-edit
git status   # Clean working tree
```

</details>
