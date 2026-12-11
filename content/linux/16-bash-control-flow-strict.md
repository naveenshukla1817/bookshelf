---
title: "16. Bash Control Flow, Functions & Strict Mode"
order: 16
readTime: "11 min"
level: "Advanced"
---

# Bash Control Flow, Functions & Strict Mode

Why does a normal Bash script keep marching right past a failed `cd` command and run `rm -rf *` in the wrong folder—and which three flags make Bash fail fast like a real programming language?

## The Mental Model: Strict Mode Stops Silent Disasters

By default, Bash ignores errors, expands unset variables to empty strings, and only checks the *last* command in a pipe. Adding **Bash Strict Mode** at the top of production scripts fixes all three:

```bash
#!/usr/bin/env bash
set -euo pipefail
# -e: exit immediately if any command returns non-zero
# -u: treat unset variables as an error (no silent empty strings!)
# -o pipefail: fail a pipeline if ANY stage fails, not just the last one
```

## Conditionals (`[[ ... ]]`), `case`, and Loops

In Bash, always prefer modern `[[ ... ]]` over old POSIX `[ ... ]`—`[[ ... ]]` handles empty variables, spaces, and regex (`=~`) safely without word-splitting bugs.

```bash
#!/usr/bin/env bash
set -euo pipefail

ENV="${1:-dev}"              # Safe default value under set -u

if [[ "$ENV" == "prod" && -d "/var/www/app" ]]; then
    echo "Production folder verified"
elif [[ "$ENV" == "staging" ]]; then
    echo "Staging mode"
else
    echo "Local dev mode"
fi

case "$ENV" in
    prod|staging) echo "Using TLS config" ;;
    dev)          echo "Using local HTTP" ;;
    *)            echo "Unknown env: $ENV" >&2; exit 1 ;;
esac
```

Iterate safely over files using `for` or read lines from a file with `while IFS= read -r`:

```bash
for log in /var/log/*.log; do
    echo "Checking $log"
done
```

## Functions and `local` Scope

Without the `local` keyword, **every variable inside a Bash function is global** and silently overwrites variables of the same name elsewhere in your script!

```bash
check_port() {
    local host="$1"
    local port="$2"
    nc -z -w 2 "$host" "$port"
}

if check_port "127.0.0.1" 5432; then
    echo "Postgres is reachable"
fi
```

## Watch Out: Missing Spaces Inside `[[ ... ]]` & Unscoped Function Variables

In Bash, `[` and `[[` are commands/keywords—`if [[$x == 1]]` is a syntax error; you **must** leave spaces inside both brackets (`[[ "$x" == "1" ]]`). Also note under `set -e`, a failing command inside an `if ...; then` condition does *not* exit the script—which is why `if check_port ...` works cleanly.

## Practice

1. Write a strict-mode script (`set -euo pipefail`) that accepts an environment flag (`dev`, `staging`, `prod`) via `case` and exits with code `1` to `stderr` (`>&2`) for invalid values.
2. Write a function `backup_file` using `local src="$1"` that verifies `-f "$src"` inside `[[ ... ]]` before copying it to `"$src.bak"`.
3. Test `set -u` by referencing an unset variable `$MISSING_VAR` and observe how Bash aborts immediately instead of silently substituting empty text.
