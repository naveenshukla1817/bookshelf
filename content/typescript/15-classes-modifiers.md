---
title: "15. Classes, Modifiers & Abstract Classes"
order: 15
readTime: "9 min"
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

## Practice

1. Refactor a verbose 10-line `User` class (`id`, `name`, `passwordHash`) into concise TypeScript parameter properties (`readonly` and `private`).
2. Define `interface Serializable { toJSON(): string }` and have a `Session` class `implements Serializable`.
3. Create an `abstract class Notifier` with a concrete `notifyAll()` helper and an `abstract send(msg: string): void` method implemented by `EmailNotifier`.
