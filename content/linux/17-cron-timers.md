---
title: "17. Automation: Cron Jobs & Timers"
order: 17
readTime: "3 min"
level: "Advanced"
---

# Automation: Cron Jobs & Timers

Why does a backup script run flawlessly when you launch it manually at 2:00 PM, yet silently fail every single night at 3:00 AM inside `cron`?

## The Mental Model: Cron Runs in a Barebones Room

**`cron`** executes scheduled commands on a repeating calendar using a 5-field schedule:

```text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6, Sunday=0)
* * * * *  /full/path/to/command
```

Edit your user's schedule safely with `crontab -e` (and view active jobs with `crontab -l`):

```bash
# Every day at 02:30 AM, run backup script and log stdout + stderr
30 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1

# Every 15 minutes, run health check
*/15 * * * * /usr/local/bin/healthcheck.sh >> /var/log/health.log 2>&1
```

## Preventing Overlap With `flock` & Managing Logs With `logrotate`

If a 5-minute cron job takes 7 minutes to run, two copies overlap and corrupt files! Wrap jobs with **`flock`** so a second instance skips cleanly if the lock is already held:

```bash
*/5 * * * * /usr/bin/flock -n /tmp/sync.lock /usr/local/bin/sync.sh
```

And to stop `backup.log` from growing infinitely and filling your disk, add a `/etc/logrotate.d/myapp` rule:

```text
/var/log/myapp/*.log {
    daily
    rotate 14
    compress
    missingok
    notifempty
}
```

## Watch Out: The Minimal `$PATH` Cron Trap

Cron does **not** read your `~/.bashrc` or `~/.zshrc`! It usually starts with `PATH=/usr/bin:/bin`, so tools installed in `/usr/local/bin`, `~/.nvm`, or Python virtualenvs suddenly fail with `command not found`. Always set `PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin` at the top of your `crontab` (or use **absolute paths** to every binary inside your script) and redirect `>> /var/log/job.log 2>&1` so errors are never lost.

## Key Takeaways

- **5-field cron syntax:** Specify `minute hour day-of-month month day-of-week` via `crontab -e` and inspect active schedules with `crontab -l`.
- **Set explicit `$PATH` and logs:** Cron skips `~/.bashrc` and runs with a minimal `$PATH`; declare `PATH=...` or use absolute binary paths and redirect `>> log 2>&1`.
- **Prevent overlapping runs:** Wrap scheduled commands with `flock -n /tmp/job.lock` so slow jobs never collide with the next tick.
- **Rotate growing logs:** Configure `/etc/logrotate.d/` with `daily`, `rotate`, and `compress` so cron logs never fill your disk.

## Related Chapters

- [Environment Variables & Shell Config](/book/linux/08-env-vars-shell-config)
- [Services With systemd & journalctl](/book/linux/13-systemd-journalctl)
- [Capstone: Automated Backup & Health Monitor](/book/linux/20-capstone-backup-monitor)

## Practice

1. Translate these cron expressions into plain English: `0 4 * * 1`, `*/10 * * * *`, and `15 0 1 * *`.
2. Inspect your current user crontab with `crontab -l` and check `/etc/logrotate.d/` to see how system services rotate their logs.
3. Test `flock -n /tmp/demo.lock sleep 10 &` followed immediately by `flock -n /tmp/demo.lock echo "ran"` to observe how `flock -n` prevents overlapping runs.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

- `0 4 * * 1`: At **04:00 AM every Monday** (day of week `1`).
- `*/10 * * * *`: **Every 10 minutes**, every hour, every day.
- `15 0 1 * *`: At **00:15 AM on the 1st day of every month**.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
crontab -l
ls -la /etc/logrotate.d/
head -n 20 /etc/logrotate.d/rsyslog 2>/dev/null || cat /etc/logrotate.conf
```

`crontab -l` prints your user's scheduled jobs (or reports `no crontab for <user>`), while `/etc/logrotate.d/` shows per-service rotation policies controlling retention, compression, and post-rotate reloads.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
flock -n /tmp/demo.lock sleep 10 &
flock -n /tmp/demo.lock echo "ran"
echo "Second flock exit code: $?"
```

Because the background `sleep 10` holds `/tmp/demo.lock`, the second `flock -n` (non-blocking) exits immediately with status `1` and does **not** print `"ran"`. After 10 seconds, running the second command succeeds.

</details>
