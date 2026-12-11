---
title: "04. Users, Groups & Permissions"
order: 4
readTime: "10 min"
level: "Beginner"
---

# Users, Groups & Permissions

Why does `Permission denied` block even the file's creator from running a newly written script—and what do cryptic numbers like `755` and `644` actually mean?

## The Mental Model: Three Roles, Three Bits

Linux is multi-user at its core. Every file and directory stores **three permission sets**—for the **User** (owner, `u`), **Group** (`g`), and **Others** (`o`)—and each set toggles three bits: **Read (`r=4`)**, **Write (`w=2`)**, and **Execute (`x=1`)**.

```bash
ls -l deploy.sh
# -rwxr-xr-- 1 alex devs 1024 Dec 11 10:00 deploy.sh
#  |  |  |
#  u  g  o  -> owner: rwx (7), group: r-x (5), others: r-- (4)
```

For directories, `x` does not mean "run as a program"—it means **permission to enter (`cd`) and traverse** the directory!

## Changing Permissions & Ownership (`chmod`, `chown`)

You can adjust permissions using **octal math** (adding `4 + 2 + 1`) or **symbolic flags** (`u+x`, `go-w`).

```bash
# Symbolic mode: make a script executable for the owner only
chmod u+x deploy.sh

# Octal mode: classic permissions for scripts/folders (755) and private keys (600)
chmod 755 deploy.sh         # rwxr-xr-x (owner all, everyone else read+exec)
chmod 644 config.yaml       # rw-r--r-- (owner read/write, others read-only)
chmod 600 ~/.ssh/id_ed25519 # rw------- (SSH refuses to run if others can read!)

# Change owner and group recursively (-R) using sudo
sudo chown -R www-data:www-data /var/www/app
```

| Octal | Binary | Bits | Common Use Case |
| :--- | :--- | :--- | :--- |
| `7` | `111` | `rwx` | Owner of executables & directories |
| `6` | `110` | `rw-` | Regular text, config, and private keys (`600`) |
| `5` | `101` | `r-x` | Shared scripts & public directories (`755`) |
| `4` | `100` | `r--` | Read-only shared files (`644`) |
| `0` | `000` | `---` | No access at all |

## Default Masks (`umask`) & Privilege Escalation (`sudo`)

New files don't start with `777` because your shell subtracts a **`umask`** (usually `0022`, stripping write access from group and others, yielding `644` for files and `755` for directories). When you need root privileges for one administrative task, use `sudo` instead of logging in permanently as `root`.

```bash
whoami                      # Print current user
id                          # Show UID, GID, and all group memberships
umask                       # Usually 0022
```

## Watch Out: Never `chmod 777` to "Fix" Errors

Setting `chmod 777` gives **every user and compromised service** on the machine full write and execute access to your files. SSH, `sudo`, and web servers may even **refuse to run** if files are world-writable. Always grant the minimum required permission: `644` for data files, `755` for executables/directories, and `600` for secrets.

## Practice

1. Create a file `secret.txt` and check its default permissions with `ls -l` and `umask`.
2. Change `secret.txt` to `600` (`rw-------`), then create a script `hello.sh` with `echo "hi"` inside and make it executable with `chmod u+x hello.sh` before running `./hello.sh`.
3. Run `id` to inspect your user ID and groups, and explain why `chmod 755` on a directory allows others to `cd` into it while `644` blocks them.
