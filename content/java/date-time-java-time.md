---
title: "22. Date & Time (java.time)"
order: 22
readTime: "3 min"
level: "Advanced"
---

# Date & Time (java.time)

Why did legacy `java.util.Date` treat January as month `0` and mutate silently across threads—and how does `java.time` make time zones, durations, and formatting effortless and thread-safe?

## The Mental Model: Immutable Value Types Without Time-Zone Guesswork

Introduced in Java 8, `java.time` models human calendar concepts and machine timestamps separately—and **every class is immutable** (methods like `.plusDays(5)` return a new instance):

| Class | Represents | Has Time Zone? | Example Use Case |
| :--- | :--- | :---: | :--- |
| `LocalDate` | Date only (`2026-12-11`) | No | Birthdays, due dates |
| `LocalTime` | Wall-clock time (`14:30:00`) | No | Store opening hours |
| `LocalDateTime` | Date + time (`2026-12-11T14:30`) | No | Local schedule UI |
| `ZonedDateTime` | Date + time + zone (`America/New_York`) | Yes | Calendar meetings |
| `Instant` | UTC epoch timestamp | UTC | Database logs, APIs |

```java
import java.time.*;
import java.time.format.DateTimeFormatter;

LocalDate today = LocalDate.now();
LocalDate deadline = today.plusWeeks(2);

Instant nowUtc = Instant.now(); // Machine timestamp in UTC
ZonedDateTime tokyo = nowUtc.atZone(ZoneId.of("Asia/Tokyo"));

DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm z");
System.out.println(tokyo.format(fmt));
```

## `Period` vs. `Duration`

Use **`Period`** for calendar-based amounts (years, months, days—accounting for leap years and DST) and **`Duration`** for exact elapsed seconds/nanoseconds:

```java
Period sub = Period.between(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 4, 15));
System.out.println(sub.getMonths() + " months, " + sub.getDays() + " days");

Instant start = Instant.now();
// ... work ...
Duration elapsed = Duration.between(start, Instant.now());
System.out.println("Took " + elapsed.toMillis() + " ms");
```

## Watch Out: Calling `LocalDateTime` a Timestamp & Wrong `DateTimeFormatter` Case

1. `LocalDateTime` has **no** time zone—storing it for global events loses whether `"14:00"` was London or Los Angeles! Store `Instant` (UTC) in backends and convert to `ZonedDateTime` at the UI edge.
2. In `DateTimeFormatter.ofPattern(...)`, `MM` = month, `mm` = minute, `HH` = 24-hour, `hh` = 12-hour, and `yyyy` = calendar year (`YYYY` is week-based year—a classic New Year's Eve bug!).

## Key Takeaways

- Every class in `java.time` (`LocalDate`, `LocalTime`, `ZonedDateTime`, `Instant`) is **immutable** and thread-safe—methods like `.plusWeeks(2)` return new instances.
- Store machine timestamps as `Instant` (UTC) in databases and APIs, converting to `ZonedDateTime` only at the presentation layer.
- Use `Period` for calendar differences (years/months/days) and `Duration` for exact elapsed time (seconds/nanoseconds).
- Watch `DateTimeFormatter` pattern casing carefully: `yyyy` (calendar year) vs `YYYY` (week-based year), and `MM` (month) vs `mm` (minute).

## Related Chapters

- [23. Modern File I/O (NIO.2) & Optional](/book/java/11-file-io-optional)
- [27. JDBC, HttpClient & JSON](/book/java/jdbc-http-json)
- [08. Strings, StringBuilder & Text Blocks](/book/java/strings-stringbuilder)

## Practice

1. Calculate how many days remain until the next December 31 using `LocalDate` and `ChronoUnit.DAYS.between(...)`.
2. Convert a `ZonedDateTime` in `"America/New_York"` for `2026-06-15 09:00` to `"Europe/London"` using `.withZoneSameInstant(...)`.
3. Parse `"2026-11-24 18:45"` into a `LocalDateTime` using a custom `DateTimeFormatter` and format it back as `"Nov 24, 2026"`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```java
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

LocalDate today = LocalDate.now();
LocalDate yearEnd = LocalDate.of(today.getYear(), 12, 31);
long daysLeft = ChronoUnit.DAYS.between(today, yearEnd);
System.out.println("Days until Dec 31: " + daysLeft);
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

`.withZoneSameInstant(...)` preserves the exact UTC instant and adjusts the local wall clock:

```java
ZonedDateTime ny = ZonedDateTime.of(2026, 6, 15, 9, 0, 0, 0, ZoneId.of("America/New_York"));
ZonedDateTime london = ny.withZoneSameInstant(ZoneId.of("Europe/London"));
System.out.println(london); // 2026-06-15T14:00+01:00[Europe/London]
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
DateTimeFormatter inFmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
DateTimeFormatter outFmt = DateTimeFormatter.ofPattern("MMM dd, yyyy", Locale.US);

LocalDateTime parsed = LocalDateTime.parse("2026-11-24 18:45", inFmt);
System.out.println(parsed.format(outFmt)); // "Nov 24, 2026"
```

</details>
