---
title: "11. File I/O, pathlib & JSON"
order: 11
readTime: "11 min"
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

## Practice

1. Write a script that scans a folder using `Path(".").glob("*.md")` and prints each filename and its line count.
2. Save a list of 3 task dictionaries (`title`, `done`) to `tasks.json`, reload it, mark one `done: True`, and save it back.
3. Read a CSV file using `csv.DictReader` and print only rows matching a condition.
