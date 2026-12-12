---
title: "20. Capstone: Automated Backup & Health Monitor"
order: 20
readTime: "5 min"
level: "Advanced"
---

# Capstone: Automated Backup & Health Monitor

How do you tie together Bash strict mode, `tar`, `rsync`, `curl`, and `cron` into one battle-tested production script that backs up your app and alerts you the moment `/health` fails?

## The Mental Model: Idempotent, Observable Automation

Production ops scripts must satisfy three rules:
1. **Fail fast** (`set -euo pipefail`) so partial failures never silently continue.
2. **Log cleanly** with timestamps so `cron` or `journalctl` records an exact audit trail.
3. **Clean up** temporary artifacts automatically using `trap`—even if the script crashes halfway through.

## Building `/usr/local/bin/ops-monitor.sh`

Here is a complete, cohesive backup + health-check script combining everything you mastered across this book:

```bash
#!/usr/bin/env bash
set -euo pipefail

# --- Configuration ---
APP_DIR="/var/www/myapp"
BACKUP_STAGE="/tmp/myapp-backups"
REMOTE_DEST="deploy@backup-box:/backups/myapp/"
HEALTH_URL="http://127.0.0.1:3000/health"
TIMESTAMP="$(date +"%Y%m%d-%H%M%S")"
ARCHIVE_PATH="${BACKUP_STAGE}/myapp-${TIMESTAMP}.tar.gz"

log() {
    printf "[%s] %s\n" "$(date +"%F %T")" "$1"
}

cleanup() {
    # Remove archives older than 7 days to protect local disk space
    find "$BACKUP_STAGE" -type f -name "*.tar.gz" -mtime +7 -delete 2>/dev/null || true
}
trap cleanup EXIT

# 1. Verify HTTP health endpoint (-f fails on HTTP 4xx/5xx)
log "Checking health at ${HEALTH_URL}..."
if ! curl -fsS --max-time 5 "$HEALTH_URL" > /dev/null; then
    log "ERROR: Health check failed for ${HEALTH_URL}" >&2
    exit 1
fi
log "Health check passed (HTTP 200)."

# 2. Compress application directory safely
mkdir -p "$BACKUP_STAGE"
log "Creating archive ${ARCHIVE_PATH}..."
tar -czf "$ARCHIVE_PATH" -C "$(dirname "$APP_DIR")" "$(basename "$APP_DIR")"

# 3. Sync backups incrementally over SSH (skip if dry-run env is set)
if [[ "${DRY_RUN:-0}" == "1" ]]; then
    log "DRY_RUN=1: Skipping rsync to ${REMOTE_DEST}"
else
    log "Syncing backups to ${REMOTE_DEST}..."
    rsync -az --remove-source-files "$BACKUP_STAGE/" "$REMOTE_DEST"
fi

log "Backup & health cycle completed successfully."
```

## Installing and Scheduling With `flock`

```bash
sudo chmod 750 /usr/local/bin/ops-monitor.sh

# Run every hour with flock to prevent overlapping executions
0 * * * * /usr/bin/flock -n /tmp/ops-monitor.lock /usr/local/bin/ops-monitor.sh >> /var/log/ops-monitor.log 2>&1
```

## Watch Out: Missing `curl -f` & Unbounded Local Backups

By default, `curl` returns exit code `0` **even when your server responds with HTTP `500 Internal Server Error`**! Always pass `-f` (`--fail`) so HTTP errors trigger a non-zero exit code under `set -e`. Second, never keep creating timestamped `.tar.gz` archives locally without pruning (`mtime +7`) or `--remove-source-files`, or your root disk will hit 100% within weeks.

## Key Takeaways

- **Build idempotent ops scripts:** Combine `set -euo pipefail`, timestamped logging, and `trap cleanup EXIT` so failures abort cleanly without leaving stale files.
- **Pass `curl -f` on health checks:** Without `-f` (`--fail`), `curl` exits `0` even on HTTP `500`, masking broken deployments.
- **Keep archives clean & bounded:** Use `tar -C` for relative archive roots, sync off-box with `rsync --remove-source-files`, and prune old staging files (`-mtime +7`).
- **Schedule safely with `flock`:** Guard hourly cron runs with `/usr/bin/flock -n` and rotate `/var/log/ops-monitor.log` with `logrotate`.

## Related Chapters

- [Bash Control Flow, Functions & Strict Mode](/book/linux/16-bash-control-flow-strict)
- [Automation: Cron Jobs & Timers](/book/linux/17-cron-timers)
- [Logging, Metrics & Health Checks](/book/rest-apis/18-logging-metrics-health)

## Practice

1. Adapt `ops-monitor.sh` to point `APP_DIR` at a test folder in `~/demo-app`, set `HEALTH_URL` to a local `python3 -m http.server 8089`, and run it with `DRY_RUN=1 ./ops-monitor.sh`.
2. Stop the test HTTP server, re-run `./ops-monitor.sh`, and verify it exits immediately with code `1` before creating a broken backup.
3. Inspect the generated `.tar.gz` with `tar -tzvf` to verify the clean relative folder layout, then write a `logrotate` config snippet for `/var/log/ops-monitor.log`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
mkdir -p ~/demo-app && echo "ok" > ~/demo-app/index.html
python3 -m http.server 8089 --directory ~/demo-app > /dev/null 2>&1 &
SRV_PID=$!

# Point APP_DIR="$HOME/demo-app" and HEALTH_URL="http://127.0.0.1:8089/"
DRY_RUN=1 ./ops-monitor.sh
```

`curl -fsS` returns `0` against port `8089`, `tar` creates `/tmp/myapp-backups/myapp-<timestamp>.tar.gz`, and `DRY_RUN=1` logs the skipped `rsync` step without needing a remote SSH host.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
kill "$SRV_PID"
DRY_RUN=1 ./ops-monitor.sh
echo "Exit status: $?"
```

When the test server is stopped, `curl -fsS` fails to connect, triggering the `if ! curl ...` branch: the script prints `ERROR: Health check failed...` to `stderr`, runs the `EXIT` trap `cleanup`, and exits immediately with status `1` before creating a new archive.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
tar -tzvf /tmp/myapp-backups/myapp-*.tar.gz
```

Because `tar` used `-C "$(dirname "$APP_DIR")" "$(basename "$APP_DIR")"`, members appear cleanly as `demo-app/index.html` instead of deeply nested absolute paths. A matching `/etc/logrotate.d/ops-monitor` config looks like:

```text
/var/log/ops-monitor.log {
    weekly
    rotate 8
    compress
    missingok
    notifempty
}
```

</details>
