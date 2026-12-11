---
title: "07. Resolving Merge Conflicts"
order: 7
readTime: "8 min"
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

## Practice

1. On `main`, set `PORT = 3000` on line 1 of `config.txt` and commit; on a new branch `feat/port`, change line 1 of `config.txt` to `PORT = 8080` and commit.
2. Switch to `main`, run `git merge feat/port` to trigger a real conflict, and inspect `git status` and `config.txt`.
3. Resolve `config.txt` cleanly to `PORT = 8080`, remove all markers, run `git add config.txt`, and finish with `git commit`.
