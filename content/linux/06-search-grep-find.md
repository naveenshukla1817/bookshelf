---
title: "06. Searching & Filtering: grep & find"
order: 6
readTime: "10 min"
level: "Beginner"
---

# Searching & Filtering: grep & find

How do you locate one failing API key across 5,000 source files—or hunt down every log larger than 100 MB modified in the last 24 hours?

## The Mental Model: Content Search vs File Metadata Search

Beginners often mix up `grep` and `find`. Keep them cleanly separated:
- **`grep`** searches **inside file contents** for matching text or regex patterns.
- **`find`** walks directory trees looking at **file metadata** (names, types, sizes, modification dates).

```bash
# Search recursively (-r) with line numbers (-n) and extended regex (-E)
grep -rnE "ERROR|CRITICAL" /var/log/app/

# Find all regular files (-type f) ending in .log modified in the last 2 days (-mtime -2)
find /var/log -type f -name "*.log" -mtime -2
```

## Acting on Results With `-exec`, `cut`, `tr`, `sort`, and `uniq`

Once `find` or `grep` surfaces lines, classic Unix filters transform them into instant reports. Notice that `uniq` only collapses **adjacent** duplicates—so you almost always run `sort` first!

```bash
# Find *.tmp files and delete each one safely via -exec
find /tmp/builds -type f -name "*.tmp" -mtime +7 -exec rm -v {} +

# Extract HTTP status codes (column 9), count occurrences, and rank top hits
cut -d ' ' -f 9 access.log | sort | uniq -c | sort -nr | head -n 5

# Normalize uppercase tags to lowercase and squeeze repeated spaces
tr '[:upper:]' '[:lower:]' < tags.txt | tr -s ' '
```

## Modern Speed Upgrades: `ripgrep` (`rg`) & `fd`

On huge codebases, `grep -rn` crawls into `node_modules/` and `.git/` unless excluded. Modern Rust-based replacements like **`rg`** (`ripgrep`) and **`fd`** automatically respect `.gitignore` and run multi-threaded:

```bash
rg "useEffect" src/              # Blazing fast replacement for grep -rn
fd "\.tsx$" src/                 # Clean, fast replacement for find -name "*.tsx"
```

## Watch Out: Missing `sort` Before `uniq -c` & Unquoted Globs

Two classic traps hit beginners every week. First, running `cat ips.txt | uniq -c` without `sort` leaves identical IPs scattered across the output uncounted. Second, forgetting quotes in `find . -name *.log` lets your shell expand `*.log` in the current folder *before* `find` ever starts—always quote wildcards (`"*.log"`).

## Practice

1. Use `grep -rnE "localhost|127\.0\.0\.1" /etc` (redirecting `2> /dev/null`) to find local loopback references with file paths and line numbers.
2. Run `find /var/log -type f -name "*.log" 2> /dev/null` and combine it with `-exec ls -lh {} +` to inspect their sizes.
3. Extract all shells listed in `/etc/passwd` (the 7th colon-delimited field) using `cut -d ':' -f 7 /etc/passwd | sort | uniq -c | sort -nr`.
