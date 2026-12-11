---
title: "17. Automation: Cron Jobs & Timers"
order: 17
readTime: "10 min"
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

## Practice

1. Translate these cron expressions into plain English: `0 4 * * 1`, `*/10 * * * *`, and `15 0 1 * *`.
2. Inspect your current user crontab with `crontab -l` and check `/etc/logrotate.d/` to see how system services rotate their logs.
3. Test `flock -n /tmp/demo.lock sleep 10 &` followed immediately by `flock -n /tmp/demo.lock echo "ran"` to observe how `flock -n` prevents overlapping runs.
