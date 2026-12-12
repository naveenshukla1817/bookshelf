---
title: "02. Files, Directories & Symlinks"
order: 2
readTime: "5 min"
level: "Beginner"
---

# Files, Directories & Symlinks

Why does deleting a file with `rm` skip the Recycle Bin completely—and how can two different paths point to the exact same file on disk?

## The Mental Model: Names Point to Inodes

On Linux, a filename is not the file itself—it is just a **label in a directory pointing to an inode** (an index number storing permissions, size, and disk blocks). Creating, copying, or linking files manipulates either the data blocks or those labels.

```bash
# Create nested directories in one shot (-p creates missing parents)
mkdir -p projects/api/{src,tests,logs}

# Create empty files or update their modified timestamp
touch projects/api/src/app.py projects/api/README.md
```

## Copying, Moving, and Deleting Safely

Unlike GUI file managers, CLI file commands execute immediately with no undo button.

```bash
# Copy a file, or copy an entire folder recursively (-r)
cp projects/api/README.md projects/api/README.bak
cp -r projects/api projects/api-backup

# Move or rename files and directories
mv projects/api/README.bak projects/api/NOTES.md

# Remove carefully: -i prompts before each deletion
rm -i projects/api/NOTES.md
rm -ri projects/api-backup    # Interactive recursive delete for directories
```

## Hard Links vs Symbolic Links (`ln -s`)

A **hard link** creates another directory label pointing to the *same inode* on the same filesystem. A **symbolic link (symlink)** is a lightweight shortcut containing a *path string* to another file or folder—just like `/usr/bin/python` pointing to `/usr/bin/python3.12`.

```diagram
{
  "type": "memory",
  "title": "Directory Entries, Inodes & Disk Blocks",
  "caption": "Hard links share the same inode and survive deleting the original name; symlinks store a path string that breaks if the target moves.",
  "regions": [
    {
      "name": "Directory Entries",
      "cells": [
        { "id": "dir-orig", "addr": "~/api/", "label": "README.md", "value": "hard link", "tone": "emerald" },
        { "id": "dir-hard", "addr": "~/api/", "label": "README-hard", "value": "hard link", "tone": "emerald" },
        { "id": "dir-sym", "addr": "~/", "label": "nginx.log", "value": "symlink", "tone": "amber" }
      ]
    },
    {
      "name": "Inode Table",
      "cells": [
        { "id": "inode-42", "addr": "inode #4219", "label": "links=2, 644", "value": "4.1 KB", "tone": "accent" },
        { "id": "sym-inode", "addr": "inode #8803", "label": "lrwxrwxrwx", "value": "path str", "tone": "amber" }
      ]
    },
    {
      "name": "Disk / Target",
      "cells": [
        { "id": "blk-data", "addr": "ext4 blocks", "label": "README bytes", "value": "[data]", "tone": "emerald" },
        { "id": "blk-target", "addr": "/var/log/...", "label": "access.log", "value": "target", "tone": "default" }
      ]
    }
  ],
  "pointers": [
    { "from": "dir-orig", "to": "inode-42", "label": "#4219" },
    { "from": "dir-hard", "to": "inode-42", "label": "same inode" },
    { "from": "dir-sym", "to": "sym-inode", "label": "#8803" },
    { "from": "inode-42", "to": "blk-data", "label": "data blocks" },
    { "from": "sym-inode", "to": "blk-target", "label": "resolves path" }
  ]
}
```

```bash
# Create a symbolic link (most common in dev & server setups)
ln -s /var/log/nginx/access.log ~/nginx-access.log

# Create a hard link (same inode number, shares disk data)
ln projects/api/README.md projects/api/README-hard.md

# Verify links and inode numbers with ls -li
ls -li projects/api/README*.md ~/nginx-access.log
```

| Feature | Hard Link (`ln`) | Symbolic Link (`ln -s`) |
| :--- | :--- | :--- |
| Points to | Underlying inode | Target path string |
| Crosses filesystems | No | Yes |
| Links directories | No | Yes |
| If original is deleted | Data survives via remaining link | Becomes a broken ("dangling") link |

## Watch Out: The `rm -rf` & Relative Symlink Traps

Never run `rm -rf` with a variable that might be empty (e.g., `rm -rf "$DIR/"*` when `$DIR` is unset becomes `rm -rf /*`!). Second, always pass an **absolute path** when creating symlinks with `ln -s /full/path/target linkname`; relative targets are resolved relative to the *symlink's directory*, not your current `pwd`, which easily creates broken links.

## Key Takeaways

- **Names are labels:** A filename is a directory pointer to an **inode**, which holds permissions, timestamps, and disk block locations.
- **Immediate execution:** CLI commands (`cp`, `mv`, `rm`) do not use a Recycle Bin; double-check paths or pass `-i` when deleting.
- **Hard links vs. symlinks:** Hard links share the exact same inode (`ln`), while symlinks (`ln -s`) store a target path string and work across filesystems and directories.
- **Avoid destructive traps:** Quote variables in `rm -rf` and pass absolute paths to `ln -s` to prevent broken links.

## Related Chapters

- [Terminal Foundations & Filesystem Tree](/book/linux/01-terminal-filesystem)
- [Users, Groups & Permissions](/book/linux/04-users-permissions)
- [Packages & Archives (tar, gzip, zip)](/book/linux/12-packages-archives)

## Practice

1. Create a nested workspace `mkdir -p ~/lab/data/raw` and generate three empty files (`a.csv`, `b.csv`, `c.csv`) in one `touch` command.
2. Copy `~/lab` to `~/lab-copy` with `cp -r`, rename `a.csv` to `alpha.csv` with `mv`, and verify both trees with `ls -R ~/lab*`.
3. Create both a hard link and a symlink (`ln -s`) to `alpha.csv`, run `ls -li`, delete `alpha.csv`, and inspect which link still contains the file's data.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
mkdir -p ~/lab/data/raw
touch ~/lab/data/raw/{a,b,c}.csv
```

`-p` creates parent folders automatically without error if they exist, and brace expansion `{a,b,c}.csv` expands into three file arguments for a single `touch` call.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
cp -r ~/lab ~/lab-copy
mv ~/lab-copy/data/raw/a.csv ~/lab-copy/data/raw/alpha.csv
ls -R ~/lab*
```

`cp -r` copies directories recursively, `mv` renames `a.csv` inside the copy, and `ls -R` prints both directory trees so you can confirm `~/lab` still has `a.csv` while `~/lab-copy` has `alpha.csv`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
echo "id,val" > ~/lab-copy/data/raw/alpha.csv
ln ~/lab-copy/data/raw/alpha.csv ~/lab-copy/data/raw/alpha-hard.csv
ln -s ~/lab-copy/data/raw/alpha.csv ~/lab-copy/data/raw/alpha-sym.csv
ls -li ~/lab-copy/data/raw/
rm ~/lab-copy/data/raw/alpha.csv
cat ~/lab-copy/data/raw/alpha-hard.csv   # Succeeds: shares the inode
cat ~/lab-copy/data/raw/alpha-sym.csv    # Fails: No such file or directory
```

`alpha-hard.csv` shares the same inode number and keeps the data alive (link count drops from `2` to `1`), whereas `alpha-sym.csv` becomes a dangling symlink because it only stored the deleted path string.

</details>
