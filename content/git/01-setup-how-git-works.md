---
title: "01. Setup, Config & How Git Works"
order: 1
readTime: "7 min"
level: "Beginner"
---

# Setup, Config & How Git Works

Why does Git take a full snapshot of your project in milliseconds instead of storing messy diffs like older version control tools—and what actually lives inside that hidden `.git` folder?

## The Mental Model: A Content-Addressed Time Machine

Think of Git less like "Track Changes" in a word processor and more like a **flipbook camera**. Every time you save a milestone (a commit), Git hashes the exact contents of your files using SHA-1 and stores immutable snapshots inside a hidden `.git` directory.

Because identical files produce identical hashes, unchanged files are never duplicated—Git simply points the new snapshot back to the existing blob.

## Installing & Configuring Git

Before making your first commit, verify your installation and set your global identity. Git stamps your name and email onto every commit permanently.

```bash
# Verify Git is installed (2.28+ recommended for init.defaultBranch)
git --version

# Set your identity across all repositories on this machine
git config --global user.name "Asha Patel"
git config --global user.email "asha@example.com"

# Modern default branch name instead of legacy "master"
git config --global init.defaultBranch main

# Inspect all active configuration and where each setting lives
git config --list --show-origin
```

| Config Scope | Flag | Stored In | Use Case |
| :--- | :--- | :--- | :--- |
| System | `--system` | `/etc/gitconfig` | Machine-wide admin defaults |
| Global | `--global` | `~/.gitconfig` | Your personal name, email, aliases |
| Local | `--local` | `.git/config` | Work email for a specific repo |

## Inside the `.git` Object Model

Everything in Git is built from four simple object types stored inside `.git/objects/`:

- **Blob**: Raw file contents (no filename, no permissions—just bytes).
- **Tree**: A directory listing mapping filenames and permissions to blobs or subtrees.
- **Commit**: A pointer to one root tree, parent commit hash(es), author, timestamp, and message.
- **Tag**: A named pointer to a specific commit (usually for releases).

```bash
# Peek at the type and contents of any Git object using its hash
git cat-file -t HEAD      # outputs: commit
git cat-file -p HEAD      # prints tree hash, parent, author, and message
```

## Watch Out: Committing with the Wrong Identity

If you forget `user.name` or `user.email`, Git either refuses to commit or stamps your OS username (`laptop@DESKTOP-XYZ.local`). Worse, pushing commits with a personal email to a corporate repo (or vice versa) pollutes history. Override identity per repository anytime using `git config user.email "work@company.com"` without `--global`.

## Practice

1. Run `git --version` and configure your global `user.name`, `user.email`, and `init.defaultBranch main`.
2. Inspect `git config --list --show-origin` and locate the exact file on disk where your global config is saved.
3. Initialize a temporary folder with `git init` and list the contents of `.git/` (`ls -la .git` or `Get-ChildItem -Force .git`) to see `HEAD`, `objects/`, and `refs/`.
