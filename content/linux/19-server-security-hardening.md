---
title: "19. Server Security & Hardening"
order: 19
readTime: "4 min"
level: "Advanced"
---

# Server Security & Hardening

Within minutes of booting a public Linux VPS, automated bots start hammering port `22` with thousands of password guesses—how do you lock the server down without locking *yourself* out?

## The Mental Model: Attack Surface Minimization

Every open port, enabled password login, and oversized permission bit is an unnecessary door into your machine. Hardening follows **least privilege**: expose only the ports required, authenticate strictly via SSH keys, and audit elevated privileges.

## 1. Lock Down SSH (`/etc/ssh/sshd_config`)

Once you've verified your Ed25519 SSH key logs in cleanly, disable root SSH logins and password brute-forcing:

```text
# Inside /etc/ssh/sshd_config.d/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```

Always validate syntax **before** reloading SSH, and keep your current SSH terminal open while testing a second login!

```bash
sudo sshd -t                    # Verify config syntax (prints nothing if valid)
sudo systemctl reload ssh
```

## 2. Least-Privilege Firewall (`ufw`) & Safe `sudoers`

Configure `ufw` to block every unsolicited inbound packet except SSH, HTTP, and HTTPS:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH          # CRITICAL: allow SSH BEFORE enabling ufw!
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Never edit `/etc/sudoers` with a plain text editor—one syntax typo breaks `sudo` across the entire server. Always use **`sudo visudo`**, which validates syntax before saving.

## 3. Auditing Dangerous Permissions & SUID Binaries

Files with the **SUID (`4000`)** bit execute with the **file owner's privileges** (often `root`) regardless of who launches them. Audit unexpected SUID binaries and world-writable files periodically:

```bash
# Find SUID binaries across the system
sudo find / -perm -4000 -type f 2>/dev/null

# Find world-writable files outside /tmp and /proc
sudo find / -xdev -type f -perm -0002 2>/dev/null
```

## Watch Out: Enabling `ufw` Before Allowing SSH

The #1 cloud-server lockout happens when someone runs `sudo ufw enable` *before* running `sudo ufw allow OpenSSH` (or their custom SSH port). Existing connections may drop immediately and new SSH attempts time out, forcing a cloud console rescue. Always check `sudo ufw show added` before enabling!

## Key Takeaways

- **Minimize attack surface:** Disable SSH password authentication and root login (`PermitRootLogin no`), requiring Ed25519 keys instead.
- **Test before reloading:** Always validate SSH changes with `sudo sshd -t` and edit sudo rules exclusively via `sudo visudo`.
- **Allow SSH before `ufw enable`:** Set `default deny incoming`, explicitly `allow OpenSSH` (and `80`/`443`), verify with `ufw show added`, then enable.
- **Audit risky bits regularly:** Scan for unexpected SUID (`-perm -4000`) binaries and world-writable (`-perm -0002`) files.

## Related Chapters

- [Users, Groups & Permissions](/book/linux/04-users-permissions)
- [Networking & Port Diagnostics](/book/linux/10-networking-ports-diagnostics)
- [SSH, SCP & rsync](/book/linux/11-ssh-scp-rsync)

## Practice

1. Inspect your SSH daemon configuration (`sudo sshd -T | grep -E "passwordauthentication|permitrootlogin"`) to see current defaults.
2. Audit SUID binaries on your system using `find /usr/bin -perm -4000 -type f 2>/dev/null` and inspect `ls -l /usr/bin/sudo` to see the `s` bit in `-rwsr-xr-x`.
3. Review `sudo ufw status verbose` (or list open listening ports with `ss -tulpn`) and identify which services actually need external exposure.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
sudo sshd -T | grep -E "^(passwordauthentication|permitrootlogin|pubkeyauthentication) "
```

`sshd -T` prints the effective runtime configuration after merging `/etc/ssh/sshd_config` and `/etc/ssh/sshd_config.d/*.conf`. Hardened servers report `permitrootlogin no`, `passwordauthentication no`, and `pubkeyauthentication yes`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
find /usr/bin -perm -4000 -type f 2>/dev/null
ls -l /usr/bin/sudo
```

The `s` in `-rwsr-xr-x` denotes the SUID bit (`4000`), allowing normal users running `sudo` to temporarily assume `root` ownership (`UID 0`) as controlled by `/etc/sudoers`. Unexpected SUID files outside standard tools warrant investigation.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
sudo ufw status verbose
sudo ss -tulpn
```

Compare every `0.0.0.0:*` or `[::]:*` socket in `ss -tulpn` against `ufw status`: public-facing ports like `22` (SSH), `80` (HTTP), and `443` (HTTPS) should be explicitly allowed, while internal databases (`5432`, `6379`) should stay bound to `127.0.0.1` and blocked externally.

</details>
