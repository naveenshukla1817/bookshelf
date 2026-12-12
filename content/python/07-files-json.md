---
title: "11. File I/O, pathlib & JSON"
order: 11
readTime: "4 min"
level: "Intermediate"
---

# File I/O, pathlib & JSON

Why do file paths with `"data\\notes.txt"` break on Linux/Mac servers—and why can forgetting `file.close()` silently corrupt or lose the last lines you wrote?

## The Mental Model: Context Managers Lock & Clean Up Automatically

When your program opens a file, the OS gives it a limited file descriptor and buffers writes in RAM. A `with` block guarantees `file.close()` runs **even if an exception crashes mid-write**, flushing every byte safely to disk.

## Cross-Platform Paths With `pathlib`

Forget fragile string concatenation with `/` or `\`. `Path` objects overload `/` so paths compose cleanly on Windows, macOS, and Linux alike.

```python
from pathlib import Path

workspace = Path("notes_app")
workspace.mkdir(parents=True, exist_ok=True)

note_path = workspace / "journal.txt"
note_path.write_text("Day 1: Learned pathlib.\n", encoding="utf-8")

print("Exists:", note_path.exists())
print("Stem:", note_path.stem, "| Suffix:", note_path.suffix)
print(note_path.read_text(encoding="utf-8"))
```

## Streaming Large Files Line-by-Line

Never call `.read()` on a 2 GB log file—iterate the file handle directly inside `with open(...)` so Python keeps only one line in memory at a time.

```python
with open("notes_app/journal.txt", "r", encoding="utf-8") as f:
    for line_num, line in enumerate(f, start=1):
        print(f"L{line_num}: {line.rstrip()}")
```

## Saving Structured Data With JSON & CSV

JSON is the universal format for configs, APIs, and local app state.

```python
import json
from pathlib import Path

progress = {"book": "python", "completed": ["01-start", "02-variables"], "streak": 5}
db_file = Path("notes_app/progress.json")

with db_file.open("w", encoding="utf-8") as f:
    json.dump(progress, f, indent=2)

loaded = json.loads(db_file.read_text(encoding="utf-8"))
print("Streak:", loaded["streak"])
```

## Watch Out: Missing `encoding="utf-8"` on Windows

On Windows, Python's default encoding for `open()` is often `cp1252`, which crashes with `UnicodeEncodeError` as soon as text contains emojis or non-ASCII characters. Always pass `encoding="utf-8"`.

## Key Takeaways

- Always open files inside a `with` context manager so Python flushes buffers and closes the file descriptor automatically, even on errors.
- Use `pathlib.Path` and the `/` operator instead of brittle hardcoded `\` or `/` strings so scripts work identically on Windows, macOS, and Linux.
- Stream large files line-by-line (`for line in f:`) instead of calling `.read()` to keep memory usage constant ($O(1)$).
- Explicitly pass `encoding="utf-8"` when reading or writing text files to prevent `UnicodeEncodeError` on Windows `cp1252` defaults.

## Related Chapters

- [Strings in Depth](/book/python/strings-in-depth) — understand why UTF-8 `str` ↔ `bytes` encoding matters during file I/O.
- [Exceptions, Modules & Virtual Environments](/book/python/08-exceptions-modules) — handle `FileNotFoundError` and `json.JSONDecodeError` cleanly.
- [Streams, Pipes & Redirection](/book/linux/05-streams-pipes-redirection) — see how OS file descriptors, stdin, and stdout work at the shell level.

## Practice

1. Write a script that scans a folder using `Path(".").glob("*.md")` and prints each filename and its line count.
2. Save a list of 3 task dictionaries (`title`, `done`) to `tasks.json`, reload it, mark one `done: True`, and save it back.
3. Read a CSV file using `csv.DictReader` and print only rows matching a condition.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`Path(".").glob("*.md")` yields `Path` objects; streaming each file line-by-line counts lines cleanly without loading big files all at once:

```python
from pathlib import Path

for md_file in Path(".").glob("*.md"):
    with md_file.open("r", encoding="utf-8") as f:
        line_count = sum(1 for _ in f)
    print(f"{md_file.name}: {line_count} lines")
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `json.dumps` / `json.loads` (or `json.dump` / `json.load`) with `encoding="utf-8"`:

```python
import json
from pathlib import Path

path = Path("tasks.json")
tasks = [
    {"title": "Read Ch 7", "done": False},
    {"title": "Write tests", "done": False},
    {"title": "Push commit", "done": False},
]
path.write_text(json.dumps(tasks, indent=2), encoding="utf-8")

loaded = json.loads(path.read_text(encoding="utf-8"))
loaded[0]["done"] = True
path.write_text(json.dumps(loaded, indent=2), encoding="utf-8")
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Pass `newline=""` when opening CSV files so Python's `csv` module handles line endings accurately:

```python
import csv
from pathlib import Path

with Path("users.csv").open("r", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        if row["status"] == "active":
            print(row["name"], row["email"])
```

</details>
