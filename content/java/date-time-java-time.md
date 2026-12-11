---
title: "22. Date & Time (java.time)"
order: 22
readTime: "10 min"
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

## Practice

1. Calculate how many days remain until the next December 31 using `LocalDate` and `ChronoUnit.DAYS.between(...)`.
2. Convert a `ZonedDateTime` in `"America/New_York"` for `2026-06-15 09:00` to `"Europe/London"` using `.withZoneSameInstant(...)`.
3. Parse `"2026-11-24 18:45"` into a `LocalDateTime` using a custom `DateTimeFormatter` and format it back as `"Nov 24, 2026"`.
