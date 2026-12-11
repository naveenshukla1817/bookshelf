---
title: "15. Bash Scripting Foundations"
order: 15
readTime: "10 min"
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

## Practice

1. Write a script `greet.sh` using `#!/usr/bin/env bash` that accepts a name as `$1`, defaults gracefully if missing, and prints today's date using `$(date +%F)`.
2. Create a file named `"hello world.txt"` (with a space), write a script that stores it in `TARGET="hello world.txt"`, and observe how `ls $TARGET` fails while `ls "$TARGET"` succeeds.
3. Run `ls /nonexistent 2>/dev/null; echo $?` vs `ls /etc >/dev/null; echo $?` to verify non-zero vs zero exit codes.
