---
title: "03. Reading & Inspecting Files"
order: 3
readTime: "4 min"
level: "Beginner"
---

# Reading & Inspecting Files

What happens when you accidentally dump a 2 GB log file or a compiled binary straight to your terminal—and which tool lets you read it safely in milliseconds?

## The Mental Model: Right Tool for the File Size

Printing a 20-line config file and tailing a live production log require completely different tools. Linux gives you specialized viewers that stream bytes lazily rather than loading gigabytes into RAM.

```bash
# Short files: print entire contents to terminal
cat /etc/hosts

# Large files: paginate safely without freezing your terminal
less /var/log/syslog   # Navigate: Space (next page), /word (search), q (quit)
```

## Peeking at Tops, Bottoms, and Live Logs

You rarely need to read a whole log file—usually you want the schema at the top or the crash at the bottom.

```bash
head -n 15 access.log       # First 15 lines
tail -n 30 access.log       # Last 30 lines

# Follow a log file in real time as new lines are written (-f = follow)
tail -f /var/log/nginx/error.log
```

- `head -n +2 data.csv` skips the CSV header and prints from line 2 onward.
- `tail -F` (capital F) even keeps following if log rotation renames and recreates the file!

## Measuring Size, Type, and Metadata

Before opening an unknown file, inspect its type, line count, and inode timestamps without guessing from its extension.

```bash
# Count lines (-l), words (-w), or bytes (-c)
wc -l access.log

# Identify actual file format via magic bytes (ignores misleading extensions)
file MysteryUpload.png      # Reveals whether it is PNG, ASCII text, or ELF binary

# Inspect exact permissions, size, inode, and timestamps (Modify, Change, Birth)
stat /etc/passwd
```

| Command | Best For | Key Flags |
| :--- | :--- | :--- |
| `cat` | Tiny files & concatenating streams | `-n` (line numbers) |
| `less` | Reading huge files interactively | `/term` (search), `G` (end) |
| `head` / `tail` | Sampling headers or recent logs | `-n 20`, `-f` (live stream) |
| `wc` | Quick line/word counts | `-l`, `-w`, `-c` |
| `file` / `stat` | Detecting true format & metadata | No flags needed |

## Watch Out: Running `cat` on Binary Files

Linux extensions like `.dat` or `.log` are only hints—any file can contain raw binary bytes. Running `cat` on a binary executable or compressed `.gz` archive floods your terminal with control characters and can garble your prompt. Always check unknown files with `file filename` first, and if your terminal ever gets scrambled, type `reset` and press Enter.

## Key Takeaways

- **Match tool to file size:** Use `cat` for tiny files and `less` to paginate multi-gigabyte files lazily without exhausting RAM.
- **Sample logs fast:** Use `head -n` for headers, `tail -n` for recent events, and `tail -F` to follow rotating logs continuously.
- **Inspect before printing:** Run `file` to check magic bytes and `stat` to view exact inode timestamps and byte sizes.
- **Protect your terminal:** Never run `cat` on raw binaries or `.gz` archives; if your terminal garbles, run `reset`.

## Related Chapters

- [Files, Directories & Symlinks](/book/linux/02-files-directories-links)
- [Streams, Redirection & Pipes](/book/linux/05-streams-pipes-redirection)
- [Searching & Filtering: grep & find](/book/linux/06-search-grep-find)

## Practice

1. Run `file /bin/ls` and `file /etc/hosts` to compare how Linux identifies an executable binary versus plain text.
2. Count how many user accounts are listed in `/etc/passwd` using `wc -l`, then inspect only the first 5 and last 5 lines using `head` and `tail`.
3. Open a large file in `/usr/share/dict/` or `/var/log/` with `less`, search forward for a word using `/`, jump to the bottom with `G`, and exit cleanly with `q`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
file /bin/ls
file /etc/hosts
```

`file` reads the leading magic bytes rather than trusting filenames: `/bin/ls` reports `ELF 64-bit LSB pie executable` (or similar ELF binary), while `/etc/hosts` reports `ASCII text`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
wc -l /etc/passwd
head -n 5 /etc/passwd
tail -n 5 /etc/passwd
```

Each line in `/etc/passwd` represents one account, so `wc -l` gives the total account count; `head -n 5` shows system accounts like `root`, and `tail -n 5` shows the most recently added service or user accounts.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
less /var/log/syslog   # or: less /etc/services
```

Inside `less`, type `/error` (or `/http`) and press `Enter` to search forward (`n` for next match), press `G` (Shift+G) to jump straight to the end of the file, and press `q` to return cleanly to your prompt.

</details>
