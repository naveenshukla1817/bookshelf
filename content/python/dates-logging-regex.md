---
title: "13. Dates, Logging & Regex"
order: 13
readTime: "4 min"
level: "Intermediate"
---

# Dates, Logging & Regex

Why does `datetime.now()` silently cause 5-hour bugs when your server runs in UTC—and why do production engineers ban `print()` statements in favor of `logging`?

## The Mental Model: Timezones, Observability & Pattern Matching

Three standard-library workhorses power almost every backend script: `datetime` tracks **when** events happen, `logging` records **what** happened with severity and timestamps, and `re` extracts structured text from messy strings.

| Task | Module | Key Rule |
| :--- | :--- | :--- |
| Timestamps & durations | `datetime`, `zoneinfo` | Always store UTC; convert at display time |
| Diagnostics & errors | `logging` | Use levels (`INFO`, `WARNING`, `ERROR`), not `print` |
| Text validation/extraction | `re` | Use raw strings `r"..."` and precompile hot patterns |

## Timezone-Aware Dates with `datetime` and `zoneinfo`

A **naive** `datetime` has no timezone; an **aware** `datetime` knows its offset. Never mix them!

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

# Always generate current timestamps in UTC
now_utc = datetime.now(timezone.utc)
deadline = now_utc + timedelta(days=7)

# Convert UTC to a local city timezone
tokyo_time = now_utc.astimezone(ZoneInfo("Asia/Tokyo"))
print(now_utc.isoformat(), "->", tokyo_time.strftime("%Y-%m-%d %H:%M %Z"))
```

## Structured Diagnostics with `logging`

Unlike `print()`, `logging` lets you filter verbosity (`DEBUG` vs `WARNING`), format timestamps automatically, and route logs to files without editing your business logic:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("billing")

logger.debug("Hidden unless level=DEBUG")
logger.info("Processed invoice #%s", 402)
logger.warning("Retry #1 for payment gateway")
```

Notice `%s` lazy formatting: Python skips string interpolation if that log level is disabled.

## Pattern Matching with `re`

```python
import re

EMAIL_RE = re.compile(r"([\w.+-]+)@([\w-]+\.[\w.-]+)")
log_line = "User alice.k@corp.io logged in from 10.0.4.12"

match = EMAIL_RE.search(log_line)
if match:
    user, domain = match.groups()
    print(f"user={user}, domain={domain}")

ips = re.findall(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", log_line)
redacted = EMAIL_RE.sub("[REDACTED]", log_line)
```

## Watch Out: Greedy Quantifiers and `datetime.utcnow()`

In Python 3.12+, `datetime.utcnow()` is **deprecated** because it returns a naive datetime—always use `datetime.now(timezone.utc)`. In regex, `*` and `+` are **greedy**: `r"<.*>"` on `"<b>hi</b>"` matches the entire string instead of just `"<b>"`. Add `?` (`r"<.*?>"`) to make quantifiers lazy!

## Key Takeaways

- Always generate backend timestamps in **UTC** with `datetime.now(timezone.utc)` (never deprecated naive `datetime.utcnow()`) and convert to local `ZoneInfo` only at display time.
- Prefer `logging` over `print()` in production so messages carry severity levels, timestamps, and configurable file/console handlers.
- Write regex patterns with raw strings (`r"..."`), precompile hot patterns via `re.compile()`, and use lazy quantifiers (`*?`, `+?`) to prevent over-matching.

## Related Chapters

- [Strings in Depth](/book/python/strings-in-depth) — understand raw strings `r"..."` and formatting specifiers.
- [File I/O, pathlib & JSON](/book/python/07-files-json) — route logs and parsed records cleanly to files.
- [Debugging & Profiling](/book/python/debugging-profiling) — pair structured logging with interactive debugging and profiling.

## Practice

1. Parse `"2026-11-15T09:30:00+00:00"` with `datetime.fromisoformat()` and convert it to `"America/New_York"`.
2. Configure `logging` with both a console `StreamHandler` and a `FileHandler("app.log")` at `INFO` level.
3. Write a compiled regex to extract all `#hashtags` from a social post string using `re.findall`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`datetime.fromisoformat()` parses ISO-8601 strings with offsets into an aware `datetime`, which `.astimezone()` converts to New York time:

```python
from datetime import datetime
from zoneinfo import ZoneInfo

dt_utc = datetime.fromisoformat("2026-11-15T09:30:00+00:00")
dt_ny = dt_utc.astimezone(ZoneInfo("America/New_York"))
print(dt_ny.isoformat())  # 2026-11-15T04:30:00-05:00
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Pass both `StreamHandler()` and `FileHandler("app.log", encoding="utf-8")` to `logging.basicConfig(handlers=...)`:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler("app.log", encoding="utf-8"),
    ],
)
logging.info("Service started cleanly")
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Match `#` followed by one or more word characters (`\w+`), optionally anchored after start-of-string or whitespace:

```python
import re

HASHTAG_RE = re.compile(r"#(\w+)")
post = "Shipping #Python 3.13 tools with #pytest and #ruff!"
tags = HASHTAG_RE.findall(post)
print(tags)  # ['Python', 'pytest', 'ruff']
```

</details>
