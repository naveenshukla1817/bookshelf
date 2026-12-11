---
title: "02. Files, Directories & Symlinks"
order: 2
readTime: "9 min"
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

## Practice

1. Create a nested workspace `mkdir -p ~/lab/data/raw` and generate three empty files (`a.csv`, `b.csv`, `c.csv`) in one `touch` command.
2. Copy `~/lab` to `~/lab-copy` with `cp -r`, rename `a.csv` to `alpha.csv` with `mv`, and verify both trees with `ls -R ~/lab*`.
3. Create both a hard link and a symlink (`ln -s`) to `alpha.csv`, run `ls -li`, delete `alpha.csv`, and inspect which link still contains the file's data.
