---
title: "08. Environment Variables & Shell Config"
order: 8
readTime: "4 min"
level: "Intermediate"
---

# Environment Variables & Shell Config

Why does a command work inside your interactive terminal—yet suddenly fail with `command not found` after installing a new tool or running a script?

## The Mental Model: Shell Locals vs Exported Environment

Variables defined as `FOO=bar` stay **local** to your current shell. Adding `export` copies the variable into the **environment** inherited by every child process (Node, Python, Docker) you launch from that shell.

```bash
API_MODE="staging"          # Local shell variable only
export NODE_ENV="production" # Exported to child processes

env | grep NODE_ENV         # Inspect exported environment variables
which python3               # Find which binary in $PATH actually runs
```

## How `$PATH` Resolves Commands

When you type `git`, the shell does **not** scan your entire hard drive. It walks the colon-separated directories in `$PATH` from left to right and executes the **first match**.

```bash
echo "$PATH"
# /usr/local/bin:/usr/bin:/bin

# Prepend a custom bin folder so your tools take priority
export PATH="$HOME/.local/bin:$PATH"
```

## `.bashrc` vs `.bash_profile` vs `.zshrc`

Shell startup files load automatically depending on whether your session is a **login shell** (SSH / TTY login) or an **interactive non-login shell** (new terminal tab).

| Shell & Mode | Config File Read | Typical Contents |
| :--- | :--- | :--- |
| Bash (login, e.g., SSH) | `~/.bash_profile` (or `~/.profile`) | `PATH` setup; often sources `~/.bashrc` |
| Bash (interactive tab) | `~/.bashrc` | Aliases, prompt styling, tool completions |
| Zsh (interactive) | `~/.zshrc` | Aliases, plugins, `$PATH` exports |

```bash
# Useful aliases inside ~/.bashrc or ~/.zshrc
alias ll="ls -lah"
alias gs="git status"

# Reload config immediately without opening a new terminal
source ~/.bashrc
```

## Loading `.env` Files Safely

Never commit `.env` files containing API keys to Git (add `.env` to `.gitignore`). To load `.env` safely in a shell session without leaving `set -a` active afterward:

```bash
set -a                      # Auto-export all variables defined below
source .env
set +a                      # Turn auto-export back off
```

## Watch Out: Overwriting `$PATH` Instead of Appending

Writing `export PATH="/my/custom/bin"` without `:$PATH` **wipes out** `/usr/bin` and `/bin`—instantly breaking `ls`, `cat`, and `nano` until you restart your shell or reset `PATH=/usr/local/bin:/usr/bin:/bin`! Also remember: `sudo` strips most personal environment variables by default for security.

## Key Takeaways

- **Local vs. exported:** `VAR=val` stays in the current shell, while `export VAR=val` passes the variable into child processes.
- **Left-to-right `$PATH`:** Shells resolve unpathed commands by checking each colon-separated folder in `$PATH` in order.
- **Startup file differences:** Login shells read `~/.bash_profile` (or `~/.profile`), interactive Bash tabs read `~/.bashrc`, and Zsh reads `~/.zshrc`.
- **Append safely:** Always write `export PATH="$HOME/.local/bin:$PATH"`—never overwrite `$PATH` without keeping `:$PATH`.

## Related Chapters

- [Bash Scripting Foundations](/book/linux/15-bash-scripting-basics)
- [Automation: Cron Jobs & Timers](/book/linux/17-cron-timers)
- [C CLI Arguments & Environment](/book/c/cli-args-environment)

## Practice

1. Print `$PATH` with newlines (`echo "$PATH" | tr ':' '\n'`) and run `which ls` and `which bash` to trace where those binaries live.
2. Add a temporary alias `alias mkcd='echo "ready"'` in your current shell, verify it with `type mkcd`, and inspect your `~/.bashrc` or `~/.zshrc`.
3. Create a local `test.env` file (`APP_PORT=8080`), load it using `set -a; source test.env; set +a`, and verify `env | grep APP_PORT`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
echo "$PATH" | tr ':' '\n'
which ls
which bash
```

`tr ':' '\n'` translates colons into newlines so each search directory appears on its own line, and `which` prints the first matching executable path found along `$PATH` (typically `/usr/bin/ls` and `/usr/bin/bash`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
alias mkcd='echo "ready"'
type mkcd
tail -n 20 ~/.bashrc   # or ~/.zshrc on Zsh
```

`type mkcd` reports `mkcd is aliased to 'echo "ready"'`. Because it was typed interactively rather than saved in `~/.bashrc` or `~/.zshrc`, it only lasts for the current shell session.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
echo "APP_PORT=8080" > test.env
set -a
source test.env
set +a
env | grep APP_PORT
```

`set -a` automatically marks sourced variables for export so `env` (a child process) sees `APP_PORT=8080`, and `set +a` disables auto-export afterward so later temporary variables stay local.

</details>
