---
title: "09. Processes, Signals & Job Control"
order: 9
readTime: "10 min"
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

## Practice

1. Start `sleep 120 &`, inspect it with `jobs` and `ps aux | grep sleep`, bring it to the foreground with `fg`, and cancel it with `Ctrl+C`.
2. Start `sleep 300 &`, capture its PID, send a graceful `kill <PID>`, and verify it disappeared from `ps aux`.
3. Launch `nohup sleep 60 > /tmp/nohup-test.log 2>&1 &`, check its PPID with `ps -ef | grep sleep`, and clean it up before finishing.
