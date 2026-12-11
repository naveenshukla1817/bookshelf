---
title: "11. SSH, SCP & rsync"
order: 11
readTime: "10 min"
level: "Intermediate"
---

# SSH, SCP & rsync

How do engineers securely control servers across the globe without typing passwords—and synchronize 10 GB of project assets in two seconds by transferring only what changed?

## The Mental Model: Public Lock, Private Key

**SSH (Secure Shell)** replaces passwords with **asymmetric key pairs**:
- **Public key (`id_ed25519.pub`)**: Like an open padlock you place on remote servers (`~/.ssh/authorized_keys`).
- **Private key (`id_ed25519`)**: Never leaves your laptop and stays locked at `chmod 600`.

```bash
# Generate a modern, fast Ed25519 SSH key pair
ssh-keygen -t ed25519 -C "alex@laptop"

# Copy your public key onto a remote server automatically
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@203.0.113.10
```

## Simplifying Logins With `~/.ssh/config`

Instead of memorizing IP addresses, ports, and key paths, define short host aliases in `~/.ssh/config` (`chmod 600`):

```bash
# Inside ~/.ssh/config
Host prod-web
    HostName 203.0.113.10
    User deploy
    Port 2222
    IdentityFile ~/.ssh/id_ed25519
```

Now `ssh prod-web` connects immediately using all four settings!

## Transferring Files: `scp` vs `rsync`

`scp` works great for a quick one-off file copy, whereas **`rsync`** inspects timestamps and checksums to transfer **only delta changes**—saving massive bandwidth and time.

```bash
# scp: copy a single config file or recursive folder (-r)
scp nginx.conf prod-web:/etc/nginx/sites-available/app

# rsync: archive mode (-a), verbose (-v), compress (-z), mirror deletions (--delete)
# Dry-run first with -n!
rsync -avzn --delete ./dist/ prod-web:/var/www/app/
rsync -avz  --delete ./dist/ prod-web:/var/www/app/
```

## Watch Out: Trailing Slashes in `rsync` & `--delete`

In `rsync`, a trailing slash on the source completely changes what gets copied:
- `rsync -avz ./dist/ server:/var/www/` copies the **contents inside `dist`** into `/var/www/`.
- `rsync -avz ./dist server:/var/www/` creates `/var/www/dist/`!

And **always run `rsync` with `-n` (dry run) before using `--delete`**, because a typo in the destination path can wipe unrelated remote files immediately.

## Practice

1. Inspect `~/.ssh/` with `ls -la ~/.ssh` and verify that any private key files have `600` (`-rw-------`) permissions.
2. Create a sample `~/.ssh/config` block for a host alias `staging` and test how `ssh -G staging` prints the resolved configuration without even connecting.
3. Practice `rsync` locally between two directories (`~/src_demo/` and `~/dst_demo/`): run a dry run (`rsync -avzn --delete`), inspect the output, and then run the real sync.
