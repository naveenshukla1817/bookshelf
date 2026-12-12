---
title: "07. Text Processing With sed & awk"
order: 7
readTime: "4 min"
level: "Intermediate"
---

# Text Processing With sed & awk

Why open a 500 MB CSV or Nginx log in a GUI editor when a one-line `sed` or `awk` command can rewrite fields, filter slow requests, and compute totals in under a second?

## The Mental Model: Stream Editor vs Column Engine

- **`sed`** (Stream EDitor) transforms text **line by line**—ideal for regex find-and-replace (`s/old/new/g`) and deleting or extracting line ranges.
- **`awk`** splits each line into **numbered fields (`$1`, `$2`, ..., `$NF`)**—ideal for structured logs, CSVs, and quick math across columns.

```bash
# sed: preview replacing 'http://' with 'https://' globally on every line
sed 's|http://|https://|g' urls.txt

# Edit a file in place (-i) while saving a .bak backup first!
sed -i.bak 's/DEBUG=true/DEBUG=false/g' config.env
```

Using `|` as the delimiter in `s|old|new|g` avoids ugly backslash escaping (`\/`) when working with URLs and file paths.

## Instant Log Analysis With `awk`

By default, `awk` splits lines on whitespace and exposes built-in variables: `$0` (whole line), `$1..$N` (columns), `NF` (number of fields), and `NR` (current line number).

```bash
# Print only lines where HTTP status ($9) >= 500, showing IP ($1) and path ($7)
awk '$9 >= 500 { print NR, $1, $7, $9 }' access.log

# Parse colon-separated /etc/passwd (-F ':') for users with UID >= 1000
awk -F ':' '$3 >= 1000 { printf "%-15s UID=%s\n", $1, $3 }' /etc/passwd
```

## Aggregating Totals With `BEGIN` and `END`

`awk` runs `BEGIN` once before reading line 1, the main pattern block on every line, and `END` once after the last line—turning your terminal into a lightweight analytics engine:

```bash
# Sum total response bytes ($10) and calculate average payload size
awk '
  BEGIN { total = 0; count = 0 }
  $10 ~ /^[0-9]+$/ { total += $10; count++ }
  END { printf "Requests: %d | Avg Bytes: %.1f\n", count, total / count }
' access.log
```

## Watch Out: Double Quotes Breaking `$1` in `awk`

Always wrap `awk` programs in **single quotes** (`'...'`), never double quotes (`"..."`). In double quotes, Bash expands `$1` and `$NF` as *shell variables* (usually empty!) before `awk` ever sees them, silently printing blank output or wrong columns. Also, always test `sed` without `-i` first so you inspect the diff before overwriting files.

## Key Takeaways

- **Line editor vs. column engine:** Use `sed` for stream substitutions (`s|old|new|g`) and `awk` for field extraction (`$1`, `$NF`) and arithmetic.
- **Choose clean delimiters:** Swap `/` for `|` in `sed` (`s|http://|https://|g`) when editing URLs or file paths.
- **Aggregate with `BEGIN` / `END`:** Initialize counters in `BEGIN`, accumulate per matching line, and print summaries in `END`.
- **Always single-quote `awk`:** Wrapping `awk` in `'...'` prevents Bash from expanding `$1` or `$NF` before `awk` runs.

## Related Chapters

- [Streams, Redirection & Pipes](/book/linux/05-streams-pipes-redirection)
- [Searching & Filtering: grep & find](/book/linux/06-search-grep-find)
- [Python Scripting & CLI Tools](/book/python/scripting-cli)

## Practice

1. Create a sample `urls.txt` with `http://` links and use `sed` with `|` delimiters to rewrite them to `https://` without touching the original file.
2. Use `awk -F ':'` on `/etc/passwd` to print only usernames (`$1`) and home directories (`$6`) for accounts using `/bin/bash`.
3. Write a synthetic 5-line `latency.log` (`endpoint ms` pairs) and use `awk` with `BEGIN`/`END` to compute the average latency and count requests slower than `200` ms.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
printf "http://api.example.com\nhttp://docs.example.com\n" > urls.txt
sed 's|http://|https://|g' urls.txt
```

Omitting `-i` prints the transformed stream to `stdout` while keeping `urls.txt` unchanged. Using `|` avoids escaping forward slashes.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
awk -F ':' '$7 == "/bin/bash" { printf "%-15s %s\n", $1, $6 }' /etc/passwd
```

`-F ':'` splits each line on colons; `$7 == "/bin/bash"` filters for Bash accounts, and `printf` prints the username (`$1`) and home directory (`$6`) in aligned columns.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
printf "/users 120\n/orders 340\n/health 15\n/search 260\n/login 180\n" > latency.log
awk '
  BEGIN { sum = 0; slow = 0 }
  { sum += $2; if ($2 > 200) slow++ }
  END { printf "Avg: %.1f ms | Slow (>200ms): %d\n", sum / NR, slow }
' latency.log
```

For the 5 lines (`120 + 340 + 15 + 260 + 180 = 915`), `NR` equals `5`, so `sum / NR` outputs `Avg: 183.0 ms | Slow (>200ms): 2`.

</details>
