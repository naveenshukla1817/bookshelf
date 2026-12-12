---
title: "12. Packages & Archives (tar, gzip, zip)"
order: 12
readTime: "3 min"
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

## Key Takeaways

- **Use package managers:** Install verified software with `apt` or `dnf`, and always run `sudo apt update` before `sudo apt install`.
- **Two-step `.tar.gz` archives:** `tar` bundles files and permissions into one stream, while `gzip` (`-z`) compresses that stream.
- **Avoid tarbombs:** Inspect archives first with `tar -tzvf file.tar.gz` and extract into a clean target directory with `-C`.
- **Cross-platform sharing:** Use `zip -r` / `unzip -l` / `unzip -d` for portable archives and `gzip -k` for single-file compression.

## Related Chapters

- [Files, Directories & Symlinks](/book/linux/02-files-directories-links)
- [SSH, SCP & rsync](/book/linux/11-ssh-scp-rsync)
- [Capstone: Automated Backup & Health Monitor](/book/linux/20-capstone-backup-monitor)

## Practice

1. Create a folder `~/archive_lab` with three sample files, bundle it into `lab.tar.gz` using `tar -czvf`, and preview its contents with `tar -tzvf`.
2. Extract `lab.tar.gz` into a separate folder `~/restore_lab` using `tar -xzvf ... -C` and verify the original timestamps and permissions survived.
3. Repeat the pack-preview-extract cycle using `zip -r` and `unzip -l` / `unzip -d`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
mkdir -p ~/archive_lab
touch ~/archive_lab/{one,two,three}.txt
tar -czvf lab.tar.gz -C ~ archive_lab
tar -tzvf lab.tar.gz
```

`tar -czvf` creates (`-c`) a gzipped (`-z`) verbose (`-v`) archive file (`-f`), and `tar -tzvf` lists (`-t`) every member inside before extraction.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
mkdir -p ~/restore_lab
tar -xzvf lab.tar.gz -C ~/restore_lab
ls -l ~/archive_lab ~/restore_lab/archive_lab
```

`-C ~/restore_lab` changes into the target directory before extracting (`-x`), keeping your current directory clean while preserving file permissions and modification timestamps.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
zip -r lab.zip ~/archive_lab
unzip -l lab.zip
unzip lab.zip -d ~/restore_zip
```

`zip -r` recurses through `~/archive_lab`, `unzip -l` previews archived paths and sizes without writing to disk, and `unzip -d` extracts cleanly into `~/restore_zip`.

</details>
