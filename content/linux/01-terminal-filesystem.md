---
title: "01. Terminal Foundations & Filesystem Tree"
order: 1
readTime: "4 min"
level: "Beginner"
---

# Terminal Foundations & Filesystem Tree

Why does Linux start every path at a single `/` instead of drive letters like `C:`—and how do you always know where you are in the dark?

## The Mental Model: One Unified Upside-Down Tree

In Windows, each disk gets its own root (`C:\`, `D:\`). In Linux, **everything lives inside one single tree rooted at `/`**, even USB drives, network shares, and virtual hardware files. Your terminal runs a **shell** (`bash` or `zsh`)—a text interpreter that reads commands, searches your directories, and talks to the kernel for you.

```diagram
{
  "type": "tree",
  "title": "Linux Root (/) Filesystem Hierarchy",
  "caption": "Every file, device, and mount point lives beneath a single root directory (/).",
  "nodes": [
    { "id": "root", "label": "/", "sub": "Filesystem root", "x": 315, "y": 32, "tone": "accent" },
    { "id": "home", "label": "/home", "sub": "User spaces", "x": 75, "y": 116, "tone": "emerald" },
    { "id": "etc", "label": "/etc", "sub": "System configs", "x": 195, "y": 116, "tone": "amber" },
    { "id": "var", "label": "/var", "sub": "Logs & data", "x": 315, "y": 116, "tone": "amber" },
    { "id": "usr", "label": "/usr", "sub": "Apps & libs", "x": 435, "y": 116, "tone": "default" },
    { "id": "tmp", "label": "/tmp", "sub": "Scratch space", "x": 555, "y": 116, "tone": "default" },
    { "id": "alex", "label": "alex/", "sub": "~ home dir", "x": 75, "y": 202, "tone": "emerald" },
    { "id": "ssh", "label": "ssh/", "sub": "sshd_config", "x": 195, "y": 202, "tone": "default" },
    { "id": "log", "label": "log/", "sub": "syslog, nginx", "x": 315, "y": 202, "tone": "default" },
    { "id": "bin", "label": "bin/", "sub": "python3, git", "x": 435, "y": 202, "tone": "default" }
  ],
  "edges": [
    { "from": "root", "to": "home" },
    { "from": "root", "to": "etc" },
    { "from": "root", "to": "var" },
    { "from": "root", "to": "usr" },
    { "from": "root", "to": "tmp" },
    { "from": "home", "to": "alex" },
    { "from": "etc", "to": "ssh" },
    { "from": "var", "to": "log" },
    { "from": "usr", "to": "bin" }
  ]
}
```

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

## Key Takeaways

- **One unified tree:** Linux anchors every disk, folder, and device under `/` instead of separate drive letters.
- **Know where you stand:** Use `pwd` to print your working directory, `cd ~` for home, `cd -` to toggle back, and `ls -la` to reveal hidden dotfiles.
- **Standard FHS layout:** Expect configs in `/etc`, growing logs in `/var`, user files in `/home`, and installed programs in `/usr`.
- **Quote spaces and watch case:** `Notes.txt` and `notes.txt` are distinct files, and paths with spaces must be quoted or escaped.

## Related Chapters

- [Files, Directories & Symlinks](/book/linux/02-files-directories-links)
- [Reading & Inspecting Files](/book/linux/03-reading-inspecting-files)
- [Setup, Config & How Git Works](/book/git/01-setup-how-git-works)

## Practice

1. Run `pwd`, `echo "$SHELL"`, and `ls -la /` to inspect the top-level Linux filesystem tree.
2. Navigate to `/var/log`, list its contents sorted by modification time with `ls -lat`, then return home using `cd ~` and toggle back using `cd -`.
3. Explore `/etc` using `ls /etc | head -n 20` and inspect `/etc/os-release` to see which Linux distribution and version you are running.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
pwd
echo "$SHELL"
ls -la /
```

`pwd` prints your current absolute path (such as `/home/alex`), `echo "$SHELL"` prints your default login shell (`/bin/bash` or `/usr/bin/zsh`), and `ls -la /` displays all top-level FHS directories (`bin`, `etc`, `home`, `tmp`, `usr`, `var`) including hidden entries like `.` and `..`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
cd /var/log
ls -lat | head -n 15
cd ~
cd -
```

`ls -lat` lists all files (`-a`) in long format (`-l`) sorted newest-first by modification time (`-t`). `cd ~` jumps to your `$HOME` directory, and `cd -` switches directly back to `/var/log` (printing the path it returned to).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
ls /etc | head -n 20
cat /etc/os-release
```

`/etc/os-release` contains key-value metadata such as `NAME="Ubuntu"`, `VERSION_ID="24.04"`, and `ID_LIKE=debian`, making it the standard distro-agnostic way to check your Linux distribution.

</details>
