---
title: "10. Strings in Depth"
order: 10
readTime: "10 min"
level: "Intermediate"
---

# Strings in Depth

Why does `len("🚀")` return `1` in Python, yet encoding that same rocket emoji into `bytes` produces `4` bytes—and why can `"C:\new\test"` silently turn into a broken multiline string?

## The Mental Model: Text (`str`) vs Bytes (`bytes`)

Python 3 draws a strict wall between **human text** (`str`, a sequence of Unicode code points) and **raw binary data** (`bytes`, a sequence of 0–255 integers sent over networks or saved to disk).

```
  Human Text (str)  ──── .encode("utf-8") ────▶  Raw Bytes (bytes)
  "Café 🚀"         ◀─── .decode("utf-8") ────   b'Caf\xc3\xa9 \xf0\x9f\x9a\x80'
```

You can never add a `str` and `bytes` together directly—you must explicitly cross the boundary with `.encode()` or `.decode()`.

## Essential String Methods & Raw Strings

Strings are **immutable**, so every method returns a brand-new string:

```python
raw = "  Alice_Smith@Example.COM \n"
cleaned = raw.strip().lower()                  # "alice_smith@example.com"
user, domain = cleaned.split("@")              # unpack into 2 variables

csv_line = " | ".join(["Python", "3.13", "Fast"])
print(csv_line.removeprefix("Python | "))      # "3.13 | Fast" (Python 3.9+)
print("report_2026.pdf".endswith(".pdf"))      # True
```

Backslashes like `\n` (newline) or `\t` (tab) trigger escape sequences. Prefix a string with `r` to create a **raw string** where backslashes are treated literally—essential for regex patterns and Windows paths:

```python
pattern = r"\d{4}-\d{2}-\d{2}"  # backslashes stay intact
win_path = r"C:\Users\new_folder"
```

## The F-String Formatting Mini-Language

Inside `{value:spec}`, Python gives you alignment, padding, precision, thousands separators, and percentages without extra libraries:

```python
price = 1234.567
ratio = 0.874

print(f"${price:,.2f}")       # $1,234.57 (comma separator + 2 decimals)
print(f"{ratio:.1%}")         # 87.4%
print(f"{'Item':<10}|{'Qty':>5}")  # left-align 10 chars | right-align 5 chars
print(f"{42:05d}")            # 00042 (zero-padded integer)
```

## Working with `bytes` and UTF-8

```python
text = "Namaste 🙏"
payload = text.encode("utf-8")
print(type(payload), len(text), len(payload))  # <class 'bytes'> 9 12
print(payload.decode("utf-8"))                 # Namaste 🙏
```

## Watch Out: `UnicodeDecodeError` and `SyntaxWarning`

Opening a file or decoding bytes with the wrong encoding (e.g., reading UTF-8 bytes as `latin-1` or Windows `cp1252`) produces mojibake (`CafÃ©`) or crashes with `UnicodeDecodeError`. Always specify `encoding="utf-8"` explicitly. Also, in Python 3.12+, invalid escapes like `"\d"` raise a `SyntaxWarning`—use raw strings `r"\d"`!

## Practice

1. Format a receipt table with 3 items using f-string alignment (`<15` for names, `>8.2f` for prices) so all decimal points line up.
2. Convert `"Python 🐍"` to UTF-8 `bytes`, print each byte's hex value, and decode it back to `str`.
3. Fix a broken Windows path `"C:\temp\notes\todo.txt"` using a raw string and verify `len()` behaves as expected.
