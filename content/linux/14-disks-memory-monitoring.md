---
title: "14. Disks, Memory & System Health"
order: 14
readTime: "4 min"
level: "Advanced"
---

# Disks, Memory & System Health

Why does `free -h` claim your 16 GB server has almost no "free" RAM—yet the server isn't slow at all—and how do you track down what just filled 100% of your root disk?

## The Mental Model: Unused RAM Is Wasted RAM

Linux hates leaving RAM idle. Whenever your apps aren't using memory, the kernel borrows it for **Page Cache (`buff/cache`)** to cache recently read disk files. The moment an app needs memory, Linux hands that cache back instantly. Therefore, never panic at the `free` column—look at **`available`**!

```bash
free -h
#               total   used    free   shared  buff/cache  available
# Mem:           15Gi  4.2Gi   820Mi    112Mi       10Gi       11Gi
```

In this output, only `820Mi` is untouched (`free`), yet **`11Gi` is genuinely `available`** for new processes.

## Hunting Down Full Disks (`df` & `du`)

When deployments fail with `No space left on device`, check filesystem capacity with `df` first, then drill into heavy folders with `du`:

```bash
# Check mounted filesystem usage (-h = human-readable, -i = check inode exhaustion!)
df -h
df -ih

# Summarize top-level sizes inside /var/log and sort largest first
sudo du -sh /var/log/* | sort -hr | head -n 10
```

Notice `df -ih`: a disk with 30% space left can still fail writes if millions of tiny 1 KB cache files exhausted **100% of its inodes**!

## Understanding `uptime` & Load Averages

```bash
uptime
# 15:42:01 up 42 days,  3:14,  1 user,  load average: 1.85, 1.40, 1.10
```

Those three numbers are the **1-minute, 5-minute, and 15-minute load averages**—how many processes are running *or waiting* for CPU/disk I/O. Always divide load by CPU core count (`nproc`):
- Load `2.0` on a **4-core** machine = ~50% utilized (healthy).
- Load `8.0` on a **4-core** machine = overloaded queue (2x saturated).

## Watch Out: Deleted-But-Open Files Filling Disks

Ever deleted a giant 20 GB log file with `rm`, only to see `df -h` still stuck at `100%`? If a running daemon (like Nginx or Java) still holds an open file descriptor to that deleted file, Linux **cannot reclaim its disk blocks** until the process closes the file or restarts! Find those "ghost" files with:

```bash
sudo lsof +L1                 # Lists deleted files still held open by running PIDs
```

## Key Takeaways

- **Read `available`, not `free`:** Linux borrows unused RAM for disk caching (`buff/cache`) and releases it immediately when apps need memory.
- **Check blocks and inodes:** Run `df -h` for disk space and `df -ih` for inode exhaustion, then locate large folders with `du -sh`.
- **Scale load by CPU cores:** Compare `uptime` load averages ($1\text{m}, 5\text{m}, 15\text{m}$) against `nproc`; load $\le \text{cores}$ means headroom remains.
- **Catch deleted-but-open files:** Use `sudo lsof +L1` when `df -h` stays at 100% after deleting large active logs.

## Related Chapters

- [Files, Directories & Symlinks](/book/linux/02-files-directories-links)
- [Processes, Signals & Job Control](/book/linux/09-processes-signals-jobs)
- [Linux Isolation & Containers Intro](/book/linux/18-containers-cgroups)

## Practice

1. Run `free -h` and `nproc` on your machine, then compute what percentage of total RAM is actually `available`.
2. Run `df -h` and `df -ih`, then find the 5 largest directories in your home folder using `du -sh ~/* 2>/dev/null | sort -hr | head -n 5`.
3. Run `uptime` and compare the 1m, 5m, and 15m load averages against your CPU core count from `nproc`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
free -m
nproc
```

Using `free -m` for exact megabytes, divide `available` by `total` and multiply by $100$: for example, $\frac{11264}{15360} \times 100 \approx 73.3\%$ available RAM even if `free` looks small.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
df -h
df -ih
du -sh ~/* 2>/dev/null | sort -hr | head -n 5
```

`df -h` checks block capacity per mount, `df -ih` confirms `IUse%` isn't near 100% from millions of tiny files, and `sort -hr` sorts human-readable sizes (`G`, `M`, `K`) from largest to smallest.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
uptime
nproc
```

If `nproc` prints `4` and `uptime` shows `load average: 1.85, 1.40, 1.10`, the 1-minute utilization ratio is $\frac{1.85}{4} \approx 0.46$ (46% saturated), though rising from `1.10` (15m) to `1.85` (1m) indicates increasing recent demand.

</details>
