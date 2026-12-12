---
title: "05. Streams, Redirection & Pipes"
order: 5
readTime: "4 min"
level: "Beginner"
---

# Streams, Redirection & Pipes

Why did your `> output.txt` redirect still print red error messages onto your screen—and how does a single `|` turn tiny commands into data pipelines?

## The Mental Model: Three Standard Wires

Every Linux process starts with **three open file descriptors** wired to your terminal by default:
- **`0` (`stdin`)**: Standard input (your keyboard).
- **`1` (`stdout`)**: Standard output (normal results).
- **`2` (`stderr`)**: Standard error (warnings and failures).

Redirection (`>`, `>>`, `<`) plugs those wires into **files**, while a pipe (`|`) plugs one program's `stdout` directly into the next program's `stdin`.

```diagram
{
  "type": "flow",
  "title": "Standard Streams, Pipes & Redirection Flow",
  "caption": "Data enters via stdin (FD 0), flows through processes, and splits between stdout (FD 1) pipes/files and stderr (FD 2) error logs.",
  "nodes": [
    { "label": "stdin (FD 0)", "sub": "keyboard or < file", "tone": "default" },
    { "label": "Command 1", "sub": "reads & processes", "tone": "accent" },
    { "label": "Pipe (|) / tee", "sub": "FD 1 -> next FD 0", "tone": "amber" },
    { "label": "Output Targets", "sub": "> out.txt / 2> err", "tone": "emerald" }
  ],
  "edges": ["reads", "stdout", "writes"]
}
```

```bash
# Redirect stdout (1) to a file: '>' overwrites, '>>' appends
ls -la /etc > etc_list.txt
date >> etc_list.txt

# Redirect stderr (2) separately from stdout (1)
find /etc -name "*.conf" > found.txt 2> errors.log

# Combine BOTH stdout and stderr into the same file (order matters!)
./build.sh > build.log 2>&1
```

## Chaining Programs With Pipes (`|`) and `tee`

Pipes pass lines directly in memory without creating temporary files on disk. When you want to **both save output to a file and watch it on screen**, insert `tee` in the middle of the pipeline.

```bash
# Count how many files inside /etc end with .conf
ls /etc | grep "\.conf$" | wc -l

# Save build logs AND watch them live (append with tee -a)
./deploy.sh 2>&1 | tee -a deploy.log
```

| Operator | Meaning | Example |
| :--- | :--- | :--- |
| `>` | Overwrite file with `stdout` | `echo "hi" > msg.txt` |
| `>>` | Append `stdout` to file | `echo "bye" >> msg.txt` |
| `2>` | Redirect `stderr` only | `cmd 2> /dev/null` |
| `2>&1` | Send `stderr` wherever `stdout` goes | `cmd > all.log 2>&1` |
| `\|` | Pipe `stdout` to next command's `stdin` | `cat app.log \| less` |
| `tee` | Split `stdout` to screen + file | `ls \| tee files.txt` |

## Watch Out: Truncating the File You Are Reading

Never redirect output back into the **same file** you are currently reading in a pipeline: `cat notes.txt | sort > notes.txt` **empties `notes.txt` to 0 bytes before `cat` even starts reading!** The shell opens `>` targets first. Write to a temp file (`sort notes.txt > notes.sorted && mv notes.sorted notes.txt`) or use `sort -o notes.txt notes.txt`.

## Key Takeaways

- **Three file descriptors:** Every process opens `0` (`stdin`), `1` (`stdout`), and `2` (`stderr`) independently.
- **Separate or merge streams:** Use `>`/`>>` for `stdout`, `2>` for `stderr`, and `> file 2>&1` (in that order) to capture both together.
- **Compose with pipes and `tee`:** `|` connects `stdout` to the next `stdin` in memory, while `tee` saves output to a file while still printing it.
- **Never overwrite your input:** Redirecting back to the file you are reading (`cat f | sort > f`) truncates `f` before `cat` reads it.

## Related Chapters

- [Reading & Inspecting Files](/book/linux/03-reading-inspecting-files)
- [Searching & Filtering: grep & find](/book/linux/06-search-grep-find)
- [Text Processing With sed & awk](/book/linux/07-sed-awk-text)

## Practice

1. Run `ls /etc /nonexistent > out.txt 2> err.txt` and inspect both files to see how `stdout` and `stderr` separated cleanly.
2. Silence permission-denied noise by running `find /etc -name "*.conf" 2> /dev/null | head -n 10`.
3. Build a pipeline that lists `/var/log`, filters for `.log` entries, saves them to `logs.txt` with `tee`, and counts the matching lines with `wc -l`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
ls /etc /nonexistent > out.txt 2> err.txt
head -n 5 out.txt
cat err.txt
```

`out.txt` receives the normal directory listing from `stdout` (FD 1), while `err.txt` captures `ls: cannot access '/nonexistent': No such file or directory` from `stderr` (FD 2).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
find /etc -name "*.conf" 2> /dev/null | head -n 10
```

`2> /dev/null` discards permission-denied errors into the kernel bit-bucket while leaving `stdout` clean for `head -n 10` to print the first 10 `.conf` matches.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
ls /var/log | grep "\.log$" | tee logs.txt | wc -l
```

`grep "\.log$"` filters filenames ending in `.log`, `tee logs.txt` writes those matching filenames to disk *and* passes them downstream on `stdout`, and `wc -l` prints the total line count.

</details>
