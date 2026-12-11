---
title: "10. Networking & Port Diagnostics"
order: 10
readTime: "10 min"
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

## Practice

1. Run `ip addr` and `ss -tulpn` on your machine to identify your loopback interface (`lo`) and list all locally listening ports.
2. Use `dig +short github.com` and `curl -I https://github.com` to inspect DNS resolution and HTTP response headers.
3. Start a quick test server (`python3 -m http.server 8089 &`), verify it appears in `ss -tulpn | grep 8089`, fetch it with `curl -i http://127.0.0.1:8089`, then stop it cleanly.
