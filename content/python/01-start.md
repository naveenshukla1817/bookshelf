---
title: "02. Python Foundations"
order: 2
readTime: "7 min"
level: "Beginner"
---

# Python Foundations

Why can a 3-line Python script automate tasks that take 30 lines in C or Java—and why does a single stray space crash it before it even starts?

## The Mental Model: Talking in Plain English

Most programming languages wrap instructions in curly braces `{}` and semicolons `;`. Python strips all of that away and uses **indentation** (spaces) to group blocks of code. Think of it like an outline in a notebook: anything indented under a heading belongs inside that heading.

```python
# Your first Python program — zero boilerplate
name = "Asha"
chapters_done = 1

print(f"Welcome, {name}!")
print("Remaining today:", 12 - chapters_done)
```

Notice there is no `main()` function or type declaration. Python reads top-to-bottom and executes each line immediately.

## Variables as Name Tags, Not Boxes

In C or Java, a variable is a fixed-size box in memory. In Python, a variable is a **sticky note** attached to a value. You can move the sticky note onto a different value anytime, and Python figures out the type at runtime.

```python
score = 10          # integer (int)
score = 10.5        # now points to a decimal (float)
language = "Python" # text (str)
is_ready = True     # boolean (bool) — capital T and F!

print(type(score), type(language), type(is_ready))
```

## Making Decisions with Indentation

Because Python uses 4 spaces (by convention) instead of `{ }`, indentation is **syntax**, not decoration.

```python
streak = 5

if streak >= 7:
    print("Full week streak! Keep going.")
elif streak >= 3:
    print("Nice momentum!")
else:
    print("Day one starts now.")

print("This always runs because it is not indented.")
```

## Getting User Input

`input()` pauses the program and waits for the user to type something—and it **always** returns a string (`str`), even if the user types digits.

```python
age_text = input("Enter your age: ")
age = int(age_text)  # convert text "21" -> number 21
print(f"Next year you will be {age + 1}.")
```

## Watch Out: Mixing Tabs and Spaces

If you press `Tab` on one line and 4 spaces on the next, Python raises `IndentationError` or `TabError`. Configure your editor to insert 4 spaces automatically whenever you press Tab.

## Practice

1. Ask the user for their name and favorite language using `input()`, then print `"Hi <name>, <language> is awesome!"`.
2. Write a short temperature check: print `"Hot"` if `temp >= 30`, `"Pleasant"` if `temp >= 18`, otherwise `"Cold"`.
3. Intentionally misalign one `print` inside an `if` block to see the exact `IndentationError` Python shows, then fix it.
