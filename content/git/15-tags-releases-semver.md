---
title: "15. Tags, Releases & SemVer"
order: 15
readTime: "3 min"
level: "Advanced"
---

# Tags, Releases & SemVer

Commit hashes like `9a4f21c` are impossible for humans to remember—so how do software teams pin exact production releases like `v2.4.1` and ship downloadable artifacts on GitHub?

## The Mental Model: Permanent Milestones on History

Unlike branches—which slide forward every time you make a commit—a **tag** is a permanent bookmark nailed to a specific commit in time. While you *can* use **lightweight tags** (just a pointer), production releases almost always use **annotated tags**, which are full Git objects storing the tagger's name, date, release message, and optional GPG signature.

## Creating and Pushing Tags

Tags do **not** get pushed automatically when you run `git push`—you must push them explicitly.

```bash
# Create an annotated release tag (recommended for releases)
git tag -a v1.0.0 -m "Release v1.0.0: initial public CLI"

# Tag an older commit retroactively by passing its hash
git tag -a v0.9.0 3f8a21c -m "Beta milestone"

# List tags matching a pattern and inspect one
git tag -l "v1.*"
git show v1.0.0

# Push a single tag (or all tags) to GitHub
git push origin v1.0.0
git push origin --tags
```

| Tag Type | Command | Stores Author/Date/Message? | Use Case |
| :--- | :--- | :--- | :--- |
| Lightweight | `git tag temp-check` | No (just a commit pointer) | Temporary local bookmarks |
| Annotated | `git tag -a v1.0.0 -m "..."` | **Yes** (full Git object) | Public releases & CI triggers |

## Semantic Versioning (SemVer)

Version numbers follow `MAJOR.MINOR.PATCH` so downstream users immediately know whether upgrading is safe:

- **MAJOR** (`2.0.0`): Breaking API or CLI changes that may break existing users.
- **MINOR** (`1.3.0`): New backwards-compatible features.
- **PATCH** (`1.3.1`): Backwards-compatible bug fixes or security patches.

## Publishing GitHub Releases

Once you push an annotated tag like `v1.0.0` to GitHub, you can turn it into a **GitHub Release** (via the **Releases** tab or `gh release create v1.0.0 --generate-notes`) to auto-generate changelog notes from merged PRs and attach compiled binaries or `.zip` bundles.

## Watch Out: Moving a Published Tag

Never delete and recreate a tag like `v1.0.0` on a different commit after users or package managers have already fetched it. Package caches and CI pipelines expect release tags to be **immutable**—bump the patch version (`v1.0.1`) instead!

## Key Takeaways

- Unlike branches, **tags** stay pinned to a single commit permanently; use **annotated tags** (`git tag -a v1.0.0 -m "..."`) for releases because they store tagger, date, and message metadata.
- `git push` does not upload tags by default—explicitly run `git push origin <tag>` (or `--tags`).
- **Semantic Versioning (`MAJOR.MINOR.PATCH`)** communicates breaking changes (`MAJOR`), backwards-compatible features (`MINOR`), and bugfixes (`PATCH`).
- Never move or overwrite an already-published release tag; increment the patch version (`v1.0.1`) instead.

## Related Chapters

- [17. GitHub Actions CI/CD Basics](/book/git/17-github-actions-cicd)
- [19. Team Workflows & Repository Security](/book/git/19-team-workflows-security)
- [19. Containers & Deployment (REST APIs)](/book/rest-apis/19-containers-deployment)

## Practice

1. Create an annotated tag `v1.0.0` on your latest commit with `git tag -a v1.0.0 -m "First release"` and inspect its metadata with `git show v1.0.0`.
2. Push the tag to GitHub (`git push origin v1.0.0`) and create a GitHub Release with auto-generated release notes.
3. Make a small bugfix commit and tag it `v1.0.1` following SemVer rules.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`-a` creates a full annotated tag object storing author, timestamp, and release message, all visible via `git show`:

```bash
git tag -a v1.0.0 -m "First release"
git show v1.0.0
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Push the single tag explicitly, then publish the GitHub Release via CLI (`gh release create`) or the repository's **Releases** tab:

```bash
git push origin v1.0.0
gh release create v1.0.0 --generate-notes
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

A backwards-compatible bugfix increments only the `PATCH` segment (`1.0.0` → `1.0.1`):

```bash
echo "fixed=true" >> app.conf
git add app.conf && git commit -m "fix: handle empty config value"
git tag -a v1.0.1 -m "Release v1.0.1: config fix"
git push origin main v1.0.1
```

</details>
