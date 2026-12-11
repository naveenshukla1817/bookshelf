---
title: "01. Terminal Foundations & Filesystem Tree"
order: 1
readTime: "8 min"
level: "Beginner"
---

# Terminal Foundations & Filesystem Tree

Why does Linux start every path at a single `/` instead of drive letters like `C:`—and how do you always know where you are in the dark?

## The Mental Model: One Unified Upside-Down Tree

In Windows, each disk gets its own root (`C:\`, `D:\`). In Linux, **everything lives inside one single tree rooted at `/`**, even USB drives, network shares, and virtual hardware files. Your terminal runs a **shell** (`bash` or `zsh`)—a text interpreter that reads commands, searches your directories, and talks to the kernel for you.

```bash
# Check which shell is active and where you currently stand
echo "$SHELL"       # e.g., /bin/bash or /usr/bin/zsh
pwd                 # Print Working Directory (e.g., /home/alex)

# List all files, including hidden dotfiles (starting with '.')
ls -la
```

## Navigating Paths: Absolute vs Relative

An **absolute path** starts at `/` and works from anywhere. A **relative path** starts from your current directory (`pwd`).

```bash
cd /var/log         # Absolute: jump straight to system logs
cd ..               # Relative: move up one parent directory
cd ~                # Shortcut: jump back to your home directory (/home/user)
cd -                # Toggle back to the previous directory you were in
```

- `.` always means the **current directory**.
- `..` always means the **parent directory**.
- Hidden config files (like `.bashrc`) start with `.` and only show up with `ls -a`.

## The Linux Filesystem Hierarchy (FHS)

Every major Linux distribution organizes top-level folders using the same convention:

| Directory | Purpose | Real-World Examples |
| :--- | :--- | :--- |
| `/` | Root of the entire filesystem | Top-level anchor |
| `/home` | Personal user workspaces | `/home/alex/projects` |
| `/etc` | System-wide configuration files | `/etc/ssh/sshd_config`, `/etc/hosts` |
| `/var` | Variable data that grows over time | `/var/log/syslog`, `/var/lib/docker` |
| `/usr` | User programs and shared libraries | `/usr/bin/python3`, `/usr/local/bin` |
| `/tmp` | Temporary scratch space | Wiped on reboot; world-writable |

## Watch Out: Spaces in Filenames & Case Sensitivity

Linux is strictly **case-sensitive**: `Notes.txt` and `notes.txt` are two completely different files. Also, spaces break unquoted paths—`cd my folder` tells `cd` to open `my` and pass `folder` as a second argument. Always quote paths with spaces (`cd "my folder"`) or escape them (`cd my\ folder`).

## Practice

1. Run `pwd`, `echo "$SHELL"`, and `ls -la /` to inspect the top-level Linux filesystem tree.
2. Navigate to `/var/log`, list its contents sorted by modification time with `ls -lat`, then return home using `cd ~` and toggle back using `cd -`.
3. Explore `/etc` using `ls /etc | head -n 20` and inspect `/etc/os-release` to see which Linux distribution and version you are running.
