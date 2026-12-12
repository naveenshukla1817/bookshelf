---
title: "13. Services With systemd & journalctl"
order: 13
readTime: "4 min"
level: "Advanced"
---

# Services With systemd & journalctl

How does a production server automatically start your web app on boot, restart it 3 seconds after a crash, and capture every `stdout`/`stderr` line cleanly?

## The Mental Model: PID 1 Supervises Everything

On modern Linux distributions, **`systemd`** is PID 1—the very first userspace process started by the kernel. It manages background daemons via **unit files** (`.service`) and routes all service logs into a structured binary journal (`journald`) queried with **`journalctl`**.

```diagram
{
  "type": "graph",
  "title": "systemd Service Supervision & journald Loop",
  "caption": "systemd (PID 1) loads .service definitions, launches and restarts the app on failure, and streams stdout/stderr into journald.",
  "nodes": [
    { "id": "pid1", "label": "systemd", "sub": "PID 1 supervisor", "x": 95, "y": 110, "tone": "accent" },
    { "id": "unit", "label": ".service", "sub": "daemon-reload", "x": 250, "y": 48, "tone": "default" },
    { "id": "app", "label": "App Proc", "sub": "ExecStart runs", "x": 415, "y": 110, "tone": "emerald" },
    { "id": "restart", "label": "Restart", "sub": "on-failure (3s)", "x": 250, "y": 176, "tone": "amber" },
    { "id": "journal", "label": "journald", "sub": "journalctl -u", "x": 565, "y": 110, "tone": "accent" }
  ],
  "edges": [
    { "from": "pid1", "to": "unit", "label": "reads", "directed": true },
    { "from": "unit", "to": "app", "label": "starts", "directed": true, "tone": "accent" },
    { "from": "app", "to": "restart", "label": "crash", "directed": true, "tone": "amber" },
    { "from": "restart", "to": "pid1", "label": "re-run", "directed": true, "tone": "amber" },
    { "from": "app", "to": "journal", "label": "stdout", "directed": true, "tone": "accent" }
  ]
}
```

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

## Key Takeaways

- **PID 1 supervision:** `systemd` starts, monitors, and restarts background services declared in `/etc/systemd/system/*.service`.
- **Lifecycle controls:** Use `systemctl enable --now` to start on boot, `reload` for zero-downtime config reloads, and `status` for quick health checks.
- **Reload unit definitions:** Always run `sudo systemctl daemon-reload` after editing any `.service` file before restarting it.
- **Structured logging:** Query service output by unit, time range, and priority with `journalctl -u <unit> --since ... -p err`.

## Related Chapters

- [Processes, Signals & Job Control](/book/linux/09-processes-signals-jobs)
- [Automation: Cron Jobs & Timers](/book/linux/17-cron-timers)
- [Logging, Metrics & Health Checks](/book/rest-apis/18-logging-metrics-health)

## Practice

1. Run `systemctl list-units --type=service --state=running` to see what background services are currently active on your system.
2. Inspect an existing unit definition with `systemctl cat ssh` (or `cron` / `systemd-journald`) to study its `[Unit]`, `[Service]`, and `[Install]` sections.
3. Query the last 20 log entries for any active service using `journalctl -u <service> -n 20 --no-pager`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
systemctl list-units --type=service --state=running --no-pager
```

This prints all active `.service` units (e.g., `ssh.service`, `cron.service`, `systemd-journald.service`) along with their `LOAD`, `ACTIVE`, and `SUB` (`running`) states.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
systemctl cat systemd-journald
```

`systemctl cat` prints the full unit file path and all active drop-in overrides, showing `[Unit]` ordering (`After=`, `Description=`), `[Service]` execution (`ExecStart=`, `Restart=`), and `[Install]` targets (`WantedBy=`).

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
sudo journalctl -u ssh -n 20 --no-pager
# or for journald itself:
sudo journalctl -u systemd-journald -n 20 --no-pager
```

`-u` filters logs to that specific systemd unit, `-n 20` shows the latest 20 lines, and `--no-pager` prints directly to `stdout` without opening `less`.

</details>
