---
title: "20. Capstone: Automated Backup & Health Monitor"
order: 20
readTime: "12 min"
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

## Practice

1. Adapt `ops-monitor.sh` to point `APP_DIR` at a test folder in `~/demo-app`, set `HEALTH_URL` to a local `python3 -m http.server 8089`, and run it with `DRY_RUN=1 ./ops-monitor.sh`.
2. Stop the test HTTP server, re-run `./ops-monitor.sh`, and verify it exits immediately with code `1` before creating a broken backup.
3. Inspect the generated `.tar.gz` with `tar -tzvf` to verify the clean relative folder layout, then write a `logrotate` config snippet for `/var/log/ops-monitor.log`.
