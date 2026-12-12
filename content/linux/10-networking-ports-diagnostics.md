---
title: "10. Networking & Port Diagnostics"
order: 10
readTime: "4 min"
level: "Intermediate"
---

# Networking & Port Diagnostics

Your backend says it started on port `3000`, yet browsers get `Connection refused` or `Address already in use`—how do you prove in 10 seconds what is actually listening where?

## The Mental Model: Interfaces, DNS, Sockets, and Firewalls

Debugging Linux networking works best **bottom-up**:
1. **Interface**: Does the machine have an IP (`ip addr`)?
2. **Reachability & DNS**: Can it resolve names (`dig`) and reach peers (`ping`)?
3. **Listening Sockets**: Is a process bound to `127.0.0.1` (local only) or `0.0.0.0` (all interfaces) (`ss`, `lsof`)?
4. **Firewall & HTTP**: Is `ufw` blocking the port, and what headers does `curl` see?

```diagram
{
  "type": "flow",
  "title": "Inbound Packet -> Firewall -> Socket -> Process Flow",
  "caption": "Trace connectivity bottom-up: DNS & interface (ip addr), firewall (ufw), listening socket (ss -tulpn), bind address, and HTTP response (curl).",
  "nodes": [
    { "label": "Client Request", "sub": "dig DNS -> IP", "tone": "default" },
    { "label": "NIC / Interface", "sub": "eth0 / lo (ip addr)", "tone": "accent" },
    { "label": "Firewall (ufw)", "sub": "allow / deny port", "tone": "amber" },
    { "label": "Kernel Socket", "sub": "ss -tulpn lookup", "tone": "accent" },
    { "label": "Bind Address", "sub": "0.0.0.0 vs 127.0.0.1", "tone": "rose" },
    { "label": "App Process", "sub": "HTTP reply (curl)", "tone": "emerald" }
  ],
  "edges": ["TCP SYN", "inspect", "pass", "match", "accept"]
}
```

```bash
ip addr show                # Show network interfaces (eth0, lo) and IPv4/IPv6 addresses
ping -c 4 1.1.1.1           # Send 4 ICMP packets to verify raw connectivity
dig +short example.com      # Query DNS A records cleanly
```

## Finding Who Owns a Port (`ss` & `lsof`)

When an app crashes with `EADDRINUSE`, `ss` (Socket Statistics) and `lsof` reveal the exact PID holding that port.

```bash
# List all listening TCP (-t) & UDP (-u) sockets with numeric ports (-n) and processes (-p)
sudo ss -tulpn

# Check specifically who is listening on port 3000
sudo lsof -i :3000
```

Look closely at the **Local Address** column:
- `127.0.0.1:3000`: Only reachable from inside the same machine (SSH/localhost).
- `0.0.0.0:3000` or `*:3000`: Accepts external connections across the network.

## Inspecting HTTP Endpoints (`curl`) & Firewall Rules (`ufw`)

`curl` lets you test APIs without a browser, inspect response headers (`-i`), or follow redirects (`-L`). Meanwhile, Ubuntu's `ufw` (Uncomplicated Firewall) controls which ports remote hosts can hit.

```bash
# Show HTTP status + response headers (-i) silently (-s)
curl -i http://localhost:3000/health

# Check firewall status and allow HTTPS traffic safely
sudo ufw status verbose
sudo ufw allow 443/tcp
```

## Watch Out: Binding to `127.0.0.1` Inside Docker or Remote VMs

Many dev servers (Vite, Flask, Next.js) bind to `127.0.0.1` by default. On a remote VPS or inside a container, external traffic hits the public interface—not `127.0.0.1`—causing mysterious timeouts even when `ufw` allows the port! Always check `ss -tulpn` and configure your server to listen on `0.0.0.0` (behind a reverse proxy or firewall).

## Key Takeaways

- **Debug bottom-up:** Verify IP interfaces (`ip addr`), DNS (`dig`), packet reachability (`ping`), listening sockets (`ss`), and HTTP (`curl`).
- **Identify port owners:** Run `sudo ss -tulpn` or `sudo lsof -i :PORT` to find which PID owns a port.
- **Check the bind address:** `127.0.0.1:3000` only accepts local traffic; `0.0.0.0:3000` accepts remote connections (subject to `ufw`).
- **Inspect HTTP directly:** `curl -i` reveals status codes and response headers without browser caching.

## Related Chapters

- [SSH, SCP & rsync](/book/linux/11-ssh-scp-rsync)
- [Server Security & Hardening](/book/linux/19-server-security-hardening)
- [Logging, Metrics & Health Checks](/book/rest-apis/18-logging-metrics-health)

## Practice

1. Run `ip addr` and `ss -tulpn` on your machine to identify your loopback interface (`lo`) and list all locally listening ports.
2. Use `dig +short github.com` and `curl -I https://github.com` to inspect DNS resolution and HTTP response headers.
3. Start a quick test server (`python3 -m http.server 8089 &`), verify it appears in `ss -tulpn | grep 8089`, fetch it with `curl -i http://127.0.0.1:8089`, then stop it cleanly.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
ip addr show lo
ss -tulpn
```

`ip addr show lo` displays the loopback interface (`127.0.0.1/8`), while `ss -tulpn` lists listening TCP (`-t`) and UDP (`-u`) sockets with numeric ports (`-n`) and owning process info (`-p`, when run with `sudo`).

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
dig +short github.com
curl -I https://github.com
```

`dig +short` returns the resolved IPv4 address(es) for `github.com`, and `curl -I` performs an HTTP `HEAD` request to display the status line (`HTTP/2 200`) and headers such as `server`, `content-type`, and security headers.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
python3 -m http.server 8089 > /dev/null 2>&1 &
SERVER_PID=$!
ss -tulpn | grep 8089
curl -i http://127.0.0.1:8089 | head -n 12
kill "$SERVER_PID"
```

`ss` confirms Python is listening on port `8089`, `curl -i` prints `HTTP/1.0 200 OK` plus the directory listing, and `kill "$SERVER_PID"` shuts down the test server cleanly.

</details>
