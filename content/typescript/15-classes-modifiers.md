---
title: "15. Classes, Modifiers & Abstract Classes"
order: 15
readTime: "4 min"
level: "Intermediate"
---

# Classes, Modifiers & Abstract Classes

What is the difference between TypeScript's `private` keyword and JavaScript's `#private` field—and how do parameter properties cut boilerplate constructors in half?

## The Mental Model: Blueprint Enforcement with Optional Runtime Armor

TypeScript's `public`, `private`, and `protected` modifiers guard your class internals at **compile time** and vanish in the emitted JS. ES2022 `#field` syntax enforces privacy at **runtime** too. Meanwhile, `implements` verifies a class fulfills an interface, and `abstract` creates base classes meant only for subclassing.

## Access Modifiers & Parameter Properties

Instead of declaring fields, repeating them in the constructor signature, and writing `this.x = x`, TypeScript lets you declare and assign them in one step inside `constructor(...)`:

```typescript
class BankAccount {
  // Parameter properties automatically create & assign fields!
  constructor(
    public readonly owner: string,
    private balance: number,
    protected bankCode: string = "CS01"
  ) {}

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.balance += amount;
  }

  getBalance(): number {
    return this.balance;
  }
}

const acct = new BankAccount("Ada", 500);
console.log(acct.owner); // OK
// acct.balance;         // Compile error: Property 'balance' is private
```

## `implements` and `abstract` Base Classes

Use `implements` to guarantee a class satisfies a contract, and `abstract` to share common logic while forcing subclasses to implement specific methods:

```typescript
interface Printable {
  format(): string;
}

abstract class DocumentItem implements Printable {
  constructor(public readonly id: string) {}

  abstract format(): string; // Subclasses MUST implement this

  print(): void {
    console.log(this.format());
  }
}

class Invoice extends DocumentItem {
  constructor(id: string, private total: number) {
    super(id);
  }

  format(): string {
    return `Invoice #${this.id}: $${this.total}`;
  }
}
```

| Modifier / Keyword | Accessible In Subclass? | Accessible Outside? | Exists at Runtime? |
| :--- | :---: | :---: | :---: |
| `public` (default) | Yes | Yes | Yes |
| `protected` | Yes | No | No (compile-only) |
| `private` | No | No | No (compile-only) |
| `#secret` (JS private) | No | No | **Yes** (hard runtime privacy) |

## Watch Out: `private` Disappears in Emitted JavaScript

A TypeScript `private balance` property is still accessible in plain JS or via `(acct as any).balance`! If you are writing a library that must hide sensitive tokens or internal state even from untrusted JS callers, use native `#balance` fields.

## Key Takeaways

- Parameter properties (`constructor(public readonly id: string, private secret: string)`) declare and assign fields in a single step.
- `private` and `protected` enforce encapsulation only at compile time, whereas `#field` enforces hard privacy at runtime.
- Use `implements` to verify interface conformance and `abstract` classes to share base methods while requiring subclasses to define abstract hooks.

## Related Chapters

- [08. interface vs type Aliases](/book/typescript/08-interface-vs-type)
- [12. Generic Interfaces, Defaults & infer](/book/typescript/12-generic-classes-infer)
- [21. Error Handling & Branded Types](/book/typescript/21-error-handling-patterns)

## Practice

1. Refactor a verbose 10-line `User` class (`id`, `name`, `passwordHash`) into concise TypeScript parameter properties (`readonly` and `private`).
2. Define `interface Serializable { toJSON(): string }` and have a `Session` class `implements Serializable`.
3. Create an `abstract class Notifier` with a concrete `notifyAll()` helper and an `abstract send(msg: string): void` method implemented by `EmailNotifier`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```typescript
class User {
  constructor(
    public readonly id: string,
    public name: string,
    private passwordHash: string
  ) {}

  verifyPassword(hash: string): boolean {
    return this.passwordHash === hash;
  }
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```typescript
interface Serializable {
  toJSON(): string;
}

class Session implements Serializable {
  constructor(public readonly token: string) {}

  toJSON(): string {
    return JSON.stringify({ token: this.token });
  }
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```typescript
abstract class Notifier {
  abstract send(msg: string): void;

  notifyAll(messages: readonly string[]): void {
    for (const msg of messages) {
      this.send(msg);
    }
  }
}

class EmailNotifier extends Notifier {
  send(msg: string): void {
    console.log("Email:", msg);
  }
}
```

</details>
