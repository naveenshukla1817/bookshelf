---
title: "12. Packages & Archives (tar, gzip, zip)"
order: 12
readTime: "9 min"
level: "Intermediate"
---

# Packages & Archives (tar, gzip, zip)

Why does Linux bundle files with `tar` *before* compressing them with `gzip`—and how do you extract a mysterious `.tar.gz` without scattering 500 files into your current folder?

## The Mental Model: Package Managers & Two-Step Archives

On Linux, you rarely download random `.exe` installers from websites. Instead, **package managers** (`apt` on Debian/Ubuntu, `dnf` on Fedora/RHEL) fetch signed software and dependencies from verified repositories.

```bash
# Debian / Ubuntu (apt)
sudo apt update                    # Refresh package index metadata
sudo apt install -y htop curl jq   # Install packages without interactive prompts
sudo apt remove htop               # Uninstall package (keep configs; 'purge' deletes configs)

# Fedora / RHEL (dnf)
sudo dnf install -y htop curl jq
```

Meanwhile, `.tar.gz` separates **archiving** (`tar` glues many files + permissions into one stream) from **compression** (`gzip` shrinks that stream).

## Creating, Listing, and Extracting `.tar.gz` & `.zip`

Memorize four single-letter `tar` flags—**c**reate, e**x**tract, lis**t**, **z**ip (gzip), **v**erbose, **f**ile:

```bash
# Compress a directory into a .tar.gz archive
tar -czvf app-backup.tar.gz ./app/

# ALWAYS list (-t) contents before extracting so you avoid a "tarbomb"!
tar -tzvf app-backup.tar.gz

# Extract into a dedicated folder (-C) cleanly
mkdir -p ./restored && tar -xzvf app-backup.tar.gz -C ./restored/
```

For cross-platform sharing with Windows/macOS users, use `zip` / `unzip` (or `gzip`/`gunzip` for single files):

```bash
zip -r release.zip ./dist/         # Create recursive zip archive
unzip -l release.zip               # Preview contents without extracting
unzip release.zip -d ./out/        # Extract into ./out/
gzip -k big.log                    # Compress single file -> big.log.gz (-k keeps original)
```

## Watch Out: The "Tarbomb" & `apt upgrade` Without `update`

Never run `tar -xzvf unknown.tar.gz` blindly inside `~/` or `/etc`—if the archive has no top-level folder, it explodes hundreds of files directly into your current directory. Always preview with `tar -tzf` first or extract into a clean subfolder with `-C`. Likewise, always run `sudo apt update` before `sudo apt install` so you don't request stale package versions that 404 on mirrors.

## Practice

1. Create a folder `~/archive_lab` with three sample files, bundle it into `lab.tar.gz` using `tar -czvf`, and preview its contents with `tar -tzvf`.
2. Extract `lab.tar.gz` into a separate folder `~/restore_lab` using `tar -xzvf ... -C` and verify the original timestamps and permissions survived.
3. Repeat the pack-preview-extract cycle using `zip -r` and `unzip -l` / `unzip -d`.
