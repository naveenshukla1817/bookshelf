---
title: "09. Processes, Signals & Job Control"
order: 9
readTime: "5 min"
level: "Intermediate"
---

# Processes, Signals & Job Control

Why should `kill -9` always be your **last resort** on a frozen database or web server—and how do you keep a long-running script alive after closing your SSH window?

## The Mental Model: Every Running Program Is a PID

When you launch a command, the Linux kernel creates a **process** with a unique **PID** (Process ID), tracks its parent (`PPID`), memory usage, and CPU time, and lets you send asynchronous **signals** to control it.

```bash
# Snapshot every running process with user, PID, CPU%, MEM%, and command
ps aux | grep nginx

# Live interactive process & resource monitors (press 'q' to quit)
top
htop                        # Colorized, tree view, easy kill/filter UI
```

## Polite Shutdown (`SIGTERM`) vs Instant Termination (`SIGKILL`)

The `kill` command doesn't actually "kill"—it **sends a signal**. By default, `kill PID` sends `SIGTERM (15)`, giving the app time to flush buffers, finish requests, and close sockets cleanly.

```diagram
{
  "type": "graph",
  "title": "Linux Process States & Signal Transitions",
  "caption": "Prefer SIGTERM (15) so processes flush buffers and exit cleanly; reserve SIGKILL (9) for deadlocked PIDs, and use Ctrl+Z / bg / fg for job control.",
  "nodes": [
    { "id": "created", "label": "Forked", "sub": "PID assigned", "x": 85, "y": 68, "tone": "default" },
    { "id": "running", "label": "Running", "sub": "Active / Ready", "x": 235, "y": 68, "tone": "emerald" },
    { "id": "stopped", "label": "Stopped", "sub": "Suspended job", "x": 310, "y": 178, "tone": "amber" },
    { "id": "resumed", "label": "Resume", "sub": "bg / fg job", "x": 160, "y": 178, "tone": "accent" },
    { "id": "term", "label": "Exited", "sub": "Clean shutdown", "x": 435, "y": 42, "tone": "accent" },
    { "id": "killed", "label": "Killed", "sub": "Kernel abort", "x": 435, "y": 122, "tone": "rose" }
  ],
  "edges": [
    { "from": "created", "to": "running", "label": "exec", "directed": true },
    { "from": "running", "to": "stopped", "label": "Ctrl+Z", "directed": true, "tone": "amber" },
    { "from": "stopped", "to": "resumed", "label": "bg/fg", "directed": true, "tone": "accent" },
    { "from": "resumed", "to": "running", "label": "CONT", "directed": true, "tone": "accent" },
    { "from": "running", "to": "term", "label": "TERM", "directed": true, "tone": "accent" },
    { "from": "running", "to": "killed", "label": "KILL -9", "directed": true, "tone": "amber" }
  ]
}
```

```bash
kill 4821                   # Sends SIGTERM (15): graceful shutdown
kill -15 4821               # Explicit SIGTERM (15)
kill -9 4821                # Sends SIGKILL (9): kernel terminates immediately (cannot be caught!)

# Kill by process name instead of looking up the PID first
pkill -f "node server.js"
```

| Signal | Number | Keyboard / Command | App Can Clean Up? |
| :--- | :--- | :--- | :--- |
| `SIGINT` | `2` | `Ctrl+C` | Yes (interrupt) |
| `SIGTSTP` | `20` | `Ctrl+Z` | Yes (pause/suspend) |
| `SIGTERM` | `15` | `kill PID` | Yes (graceful stop) |
| `SIGKILL` | `9` | `kill -9 PID` | **No** (kernel force-kills) |
| `SIGHUP` | `1` | Terminal hangup | Often used to reload configs |

## Background Jobs & Surviving Hangup (`&`, `fg`, `bg`, `nohup`)

Need your terminal back while a build runs? Append `&`, or suspend a running foreground job with `Ctrl+Z` and resume it in the background with `bg`:

```bash
./long-sync.sh &            # Start directly in background
jobs                        # List background/suspended jobs in current shell
fg %1                       # Bring job #1 back to foreground

# Survive SSH disconnects by ignoring SIGHUP and saving output to nohup.out
nohup python3 worker.py > worker.log 2>&1 &
```

## Watch Out: `kill -9` Corruption & Orphaned Terminal Jobs

Running `kill -9` on databases (PostgreSQL, MySQL) or file writers can leave **corrupted lock files or half-written transactions**. Always try `kill PID` (`SIGTERM`) first, wait a few seconds, and escalate to `kill -9` only if the process is truly deadlocked. Also, plain `&` jobs still receive `SIGHUP` when you log out—use `nohup`, `tmux`, or `systemd` for real background work.

## Key Takeaways

- **Processes are tracked by PID:** Inspect active processes with `ps aux`, `top`, or `htop` to find PIDs, parents (`PPID`), and CPU/RAM usage.
- **Signal politely first:** `kill PID` sends `SIGTERM` (`15`) for graceful cleanup; reserve `kill -9` (`SIGKILL`) for frozen processes.
- **Manage terminal jobs:** Launch in the background with `&`, pause with `Ctrl+Z`, list with `jobs`, and resume with `bg` or `fg`.
- **Survive disconnects:** Plain `&` jobs receive `SIGHUP` on logout; use `nohup`, `tmux`, or `systemd` for persistent tasks.

## Related Chapters

- [Services With systemd & journalctl](/book/linux/13-systemd-journalctl)
- [Disks, Memory & System Health](/book/linux/14-disks-memory-monitoring)
- [C Systems Programming Intro](/book/c/systems-intro)

## Practice

1. Start `sleep 120 &`, inspect it with `jobs` and `ps aux | grep sleep`, bring it to the foreground with `fg`, and cancel it with `Ctrl+C`.
2. Start `sleep 300 &`, capture its PID, send a graceful `kill <PID>`, and verify it disappeared from `ps aux`.
3. Launch `nohup sleep 60 > /tmp/nohup-test.log 2>&1 &`, check its PPID with `ps -ef | grep sleep`, and clean it up before finishing.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
sleep 120 &
jobs
ps aux | grep "[s]leep"
fg %1
# Press Ctrl+C (sends SIGINT)
```

`jobs` displays `[1]+ Running sleep 120 &`, `fg %1` attaches it back to your terminal foreground, and `Ctrl+C` sends `SIGINT (2)` to terminate it immediately.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
sleep 300 &
PID=$!
kill "$PID"
ps -p "$PID" || echo "Process terminated cleanly"
```

`$!` stores the PID of the most recent background command. `kill "$PID"` sends `SIGTERM (15)`, and `ps -p "$PID"` confirms the process is no longer running.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
nohup sleep 60 > /tmp/nohup-test.log 2>&1 &
PID=$!
ps -ef | grep "$PID"
kill "$PID"
rm -f /tmp/nohup-test.log
```

`nohup` masks `SIGHUP` so the process survives if your shell disconnects (at which point its `PPID` is reparented to `1` / `systemd`). Cleaning it up with `kill "$PID"` avoids leaving test sleeps behind.

</details>
