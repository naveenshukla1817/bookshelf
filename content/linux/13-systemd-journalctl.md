---
title: "13. Services With systemd & journalctl"
order: 13
readTime: "11 min"
level: "Advanced"
---

# Services With systemd & journalctl

How does a production server automatically start your web app on boot, restart it 3 seconds after a crash, and capture every `stdout`/`stderr` line cleanly?

## The Mental Model: PID 1 Supervises Everything

On modern Linux distributions, **`systemd`** is PID 1—the very first userspace process started by the kernel. It manages background daemons via **unit files** (`.service`) and routes all service logs into a structured binary journal (`journald`) queried with **`journalctl`**.

```bash
# Inspect status, recent log lines, and PID of a service
sudo systemctl status nginx

# Lifecycle management
sudo systemctl restart nginx       # Stop & start immediately
sudo systemctl reload nginx        # Reload config without dropping active connections
sudo systemctl enable --now myapp  # Start right now AND auto-start on boot
```

## Writing Your Own `.service` Unit File

Drop a declarative unit file into `/etc/systemd/system/myapp.service` so `systemd` runs your app as an unprivileged user and restarts it automatically on failure:

```ini
[Unit]
Description=My Node API Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/node /opt/myapp/server.js
Restart=on-failure
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

After creating or editing any unit file, reload `systemd`'s unit cache before starting it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now myapp
```

## Querying Live & Historical Logs With `journalctl`

Forget hunting through scattered `/var/log` files—`journalctl` filters logs by unit, time window, and severity:

```bash
# Follow (-f) live logs for a specific unit (-u)
sudo journalctl -u myapp -f

# Show errors from the last 30 minutes without pager wrapping
sudo journalctl -u myapp --since "30 min ago" -p err --no-pager
```

## Watch Out: Forgetting `daemon-reload` & Hardcoding Secrets

If you edit `/etc/systemd/system/myapp.service` and immediately run `systemctl restart myapp`, `systemd` **keeps running the old cached definition** until you run `sudo systemctl daemon-reload`! Also, avoid putting database passwords directly in `Environment=` inside unit files (which are often world-readable); point `EnvironmentFile=/etc/myapp/secrets.env` (`chmod 600`) instead.

## Practice

1. Run `systemctl list-units --type=service --state=running` to see what background services are currently active on your system.
2. Inspect an existing unit definition with `systemctl cat ssh` (or `cron` / `systemd-journald`) to study its `[Unit]`, `[Service]`, and `[Install]` sections.
3. Query the last 20 log entries for any active service using `journalctl -u <service> -n 20 --no-pager`.
