---
title: "05. Streams, Redirection & Pipes"
order: 5
readTime: "9 min"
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

## Practice

1. Run `ls /etc /nonexistent > out.txt 2> err.txt` and inspect both files to see how `stdout` and `stderr` separated cleanly.
2. Silence permission-denied noise by running `find /etc -name "*.conf" 2> /dev/null | head -n 10`.
3. Build a pipeline that lists `/var/log`, filters for `.log` entries, saves them to `logs.txt` with `tee`, and counts the matching lines with `wc -l`.
