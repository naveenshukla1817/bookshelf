---
title: "14. Scripting & CLI Automation"
order: 14
readTime: "4 min"
level: "Intermediate"
---

# Scripting & CLI Automation

How can a 30-line Python script safely parse command-line flags, organize thousands of messy downloads, and invoke external programs like `git` without exposing your machine to shell-injection attacks?

## The Mental Model: Python as Glue Code

Python shines as **system glue**: reading inputs from `argparse` and environment variables, moving files with `shutil` and `pathlib`, and orchestrating external CLI tools via `subprocess.run`.

| Job | Standard Library Tool | Why Use It |
| :--- | :--- | :--- |
| Parse `--flags` & `--help` | `argparse` | Auto-generates help text & validates types |
| Read secrets / config | `os.environ` / `os.getenv` | Keeps API keys out of source code |
| Copy/move folders & archives | `shutil` | High-level file ops (`copytree`, `make_archive`) |
| Run external commands | `subprocess.run` | Safe process execution with exit codes |

## Building Real CLIs with `argparse`

Never manually index `sys.argv[1]` for real tools—`argparse` validates types, defaults, and `--help` automatically:

```python
import argparse

parser = argparse.ArgumentParser(description="Resize or archive log files.")
parser.add_argument("source", help="Input directory path")
parser.add_argument("--dry-run", action="store_true", help="Preview without moving")
parser.add_argument("--limit", type=int, default=10, help="Max files to process")

args = parser.parse_args()
print(args.source, args.dry_run, args.limit)
```

## Environment Variables & `shutil` File Operations

```python
import os
import shutil
from pathlib import Path

api_key = os.getenv("API_KEY")
if not api_key:
    raise SystemExit("Missing API_KEY environment variable")

backup_dir = Path("backups")
backup_dir.mkdir(exist_ok=True)
shutil.copy2("config.json", backup_dir / "config.json")  # preserves timestamps
shutil.make_archive("backups_archive", "zip", backup_dir)
```

## Running External Commands with `subprocess.run`

Pass the command as a **list of strings** and set `check=True` so non-zero exit codes raise `CalledProcessError` instead of failing silently:

```python
import subprocess

result = subprocess.run(
    ["git", "status", "--short"],
    capture_output=True,
    text=True,
    check=True,
)
print(result.stdout)
```

## Watch Out: `shell=True` with Untrusted Input

Never write `subprocess.run(f"rm -rf {user_path}", shell=True)`. If `user_path` contains `; rm -rf /`, the shell executes both commands! Passing a list `["rm", ...]` with the default `shell=False` skips shell interpolation completely and keeps arguments safely separated.

## Key Takeaways

- Use `argparse` instead of raw `sys.argv` indexing to get automatic `--help` output, type validation, and clean flags.
- Keep secrets and environment settings out of code by reading `os.getenv()` / `os.environ`.
- Combine `pathlib` and `shutil` for safe cross-platform copying, moving, and zip archiving.
- Always invoke external commands via `subprocess.run([...], check=True)` with `shell=False` (default) to prevent shell-injection vulnerabilities.

## Related Chapters

- [File I/O, pathlib & JSON](/book/python/07-files-json) — master `Path` operations before automating file workflows.
- [Environment Variables & Shell Config](/book/linux/08-env-vars-shell-config) — learn how shells export and inherit `os.environ` variables.
- [Streams, Pipes & Redirection](/book/linux/05-streams-pipes-redirection) — understand `stdout`, `stderr`, and exit codes behind `subprocess.run`.

## Practice

1. Build `wordcount.py` using `argparse` that accepts a filename and an optional `--lines` flag (`action="store_true"`).
2. Write a script that checks `os.getenv("ENV", "dev")` and backs up all `.txt` files from `./inbox` to `./archive` using `pathlib` and `shutil.copy2`.
3. Use `subprocess.run(["python", "--version"], capture_output=True, text=True, check=True)` and print the captured output.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Define a positional `filename` argument and a boolean `--lines` flag with `action="store_true"`:

```python
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description="Count words or lines in a file.")
parser.add_argument("filename", type=Path)
parser.add_argument("--lines", action="store_true", help="Count lines instead of words")
args = parser.parse_args()

text = args.filename.read_text(encoding="utf-8")
count = len(text.splitlines()) if args.lines else len(text.split())
print(count)
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Ensure the destination directory exists with `mkdir(parents=True, exist_ok=True)` and preserve metadata with `shutil.copy2`:

```python
import os
import shutil
from pathlib import Path

env = os.getenv("ENV", "dev")
print(f"Running backup in {env} mode")

archive = Path("archive")
archive.mkdir(parents=True, exist_ok=True)
for file in Path("inbox").glob("*.txt"):
    shutil.copy2(file, archive / file.name)
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

`capture_output=True` + `text=True` returns decoded strings in `result.stdout` and `result.stderr`:

```python
import subprocess

result = subprocess.run(
    ["python", "--version"],
    capture_output=True,
    text=True,
    check=True,
)
print(result.stdout.strip() or result.stderr.strip())
```

</details>
