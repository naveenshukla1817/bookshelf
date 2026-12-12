---
title: "15. Bash Scripting Foundations"
order: 15
readTime: "4 min"
level: "Advanced"
---

# Bash Scripting Foundations

Why can a single missing pair of double quotes around `$filename` turn a harmless cleanup script into a file-deleting disaster—and how does Bash know whether the last command succeeded?

## The Mental Model: Scripts Are Automated Shell Pipelines

A Bash script is just a plain text file containing shell commands executed top to bottom. Starting with a portable **shebang** (`#!/usr/bin/env bash`) tells the kernel to find `bash` in `$PATH` instead of hardcoding `/bin/bash`.

```bash
#!/usr/bin/env bash
# First line: portable shebang

APP_NAME="billing-api"       # NO spaces around '='!
DEPLOY_DIR="/opt/${APP_NAME}"

echo "Deploying $APP_NAME to $DEPLOY_DIR..."
```

Make it executable once (`chmod +x deploy.sh`), then run it via `./deploy.sh`.

## Command Substitution, Arguments & Exit Codes (`$?`)

Every Unix command returns an integer **exit status (`$?`)** when it finishes: **`0` means success**, and **`1–255` means failure**.

```bash
#!/usr/bin/env bash
TARGET="$1"                  # First positional argument passed to script
NOW=$(date +"%Y-%m-%d")      # Command substitution: capture stdout into a variable

mkdir -p "$TARGET"
echo "mkdir exit code was: $?"
```

| Special Variable | Meaning |
| :--- | :--- |
| `$0` | Script filename itself |
| `$1`, `$2`, ... | 1st, 2nd positional arguments |
| `$#` | Total number of arguments passed |
| `$@` | All arguments (safest as `"$@"`) |
| `$?` | Exit status of previous command (`0` = OK) |

## Always Double-Quote `"$var"`

When you leave a variable unquoted (`rm $file`), Bash performs **word splitting** on spaces and **pathname globbing** on `*`/`?`. If `file="my report.txt"`, `rm $file` tries to delete two files: `my` and `report.txt`! Double quotes (`rm "$file"`) preserve spaces while still expanding the variable; single quotes (`'$file'`) treat `$file` as literal text.

## Watch Out: Spaces Around `=` & Windows Line Endings (`CRLF`)

Writing `name = "alex"` in Bash does **not** assign a variable—Bash tries to run a command named `name` with `=` as an argument! Never put spaces around `=`. Second, scripts edited on Windows may contain invisible `\r` (`CRLF`) line endings, causing confusing errors like `/usr/bin/env: 'bash\r': No such file or directory`. Configure your editor to **LF** (`\n`) or strip them with `dos2unix script.sh`.

## Key Takeaways

- **Portable headers:** Start scripts with `#!/usr/bin/env bash` and make them executable once via `chmod +x script.sh`.
- **No spaces in assignments:** Write `APP="api"` (never `APP = "api"`), and capture command output with `$(...)`.
- **Double-quote `"$var"` everywhere:** Quoting prevents Bash word splitting on spaces and unintended wildcard globbing (`*`).
- **Check exit codes (`$?`) & line endings:** `0` signals success while `1–255` signals failure; save scripts with Unix `LF` (`\n`) endings, not Windows `CRLF`.

## Related Chapters

- [Environment Variables & Shell Config](/book/linux/08-env-vars-shell-config)
- [Bash Control Flow, Functions & Strict Mode](/book/linux/16-bash-control-flow-strict)
- [Git Hooks & Automation](/book/git/16-git-hooks-automation)

## Practice

1. Write a script `greet.sh` using `#!/usr/bin/env bash` that accepts a name as `$1`, defaults gracefully if missing, and prints today's date using `$(date +%F)`.
2. Create a file named `"hello world.txt"` (with a space), write a script that stores it in `TARGET="hello world.txt"`, and observe how `ls $TARGET` fails while `ls "$TARGET"` succeeds.
3. Run `ls /nonexistent 2>/dev/null; echo $?` vs `ls /etc >/dev/null; echo $?` to verify non-zero vs zero exit codes.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
cat <<'EOF' > greet.sh
#!/usr/bin/env bash
NAME="${1:-friend}"
TODAY="$(date +%F)"
echo "Hello, $NAME! Today is $TODAY."
EOF
chmod +x greet.sh
./greet.sh Alex
./greet.sh
```

`${1:-friend}` substitutes `friend` when `$1` is omitted or empty, and `$(date +%F)` runs `date` in a subshell to inject `YYYY-MM-DD`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
touch "hello world.txt"
TARGET="hello world.txt"
ls $TARGET     # Fails: looks for 'hello' and 'world.txt' separately
ls "$TARGET"   # Succeeds: treats 'hello world.txt' as one argument
```

Unquoted `$TARGET` undergoes word splitting on whitespace, turning one filename into two separate arguments to `ls`. Double quotes preserve the space cleanly.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
ls /nonexistent 2>/dev/null; echo $?   # Prints 2 (non-zero failure)
ls /etc >/dev/null; echo $?            # Prints 0 (success)
```

Every Linux command communicates completion status via `$?`: `0` indicates success, while any non-zero integer (`1`–`255`) indicates an error condition.

</details>
