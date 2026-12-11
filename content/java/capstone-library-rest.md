---
title: "30. Capstone: Library Management REST App"
order: 30
readTime: "14 min"
level: "Advanced"
---

# Capstone: Library Management REST App

How do Maven project layout, collections, `record` types, Spring Boot REST controllers, custom exceptions, and JUnit 5 tests lock together into a single production-style Java application?

## The Mental Model: Clean Architecture End-to-End

Every concept from this book converges in a layered **Library Management REST API** (`Controller -> Service -> In-Memory Store + Tests`):

```text
library-api/
├── pom.xml
└── src/
    ├── main/java/com/library/
    │   ├── LibraryApp.java          # @SpringBootApplication
    │   ├── model/Book.java          # Java record + validation
    │   ├── service/LibraryService.java
    │   └── web/BookController.java  # REST endpoints + error mapping
    └── test/java/com/library/
        └── LibraryServiceTest.java  # JUnit 5 unit tests
```

## 1. Domain Model & Service Layer

Use a `record` for immutable book payloads, `ConcurrentHashMap` for thread-safe lookups, and `Optional` / domain exceptions for clean error handling:

```java
package com.library.model;

public record Book(String isbn, String title, String author, boolean available) {
    public Book withAvailable(boolean status) {
        return new Book(isbn, title, author, status);
    }
}
```

```java
package com.library.service;

import com.library.model.Book;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LibraryService {
    private final Map<String, Book> store = new ConcurrentHashMap<>();

    public Book addBook(Book book) {
        if (store.putIfAbsent(book.isbn(), book) != null) {
            throw new IllegalArgumentException("Duplicate ISBN: " + book.isbn());
        }
        return book;
    }

    public List<Book> searchByAuthor(String query) {
        return store.values().stream()
            .filter(b -> b.author().toLowerCase().contains(query.toLowerCase()))
            .sorted(Comparator.comparing(Book::title))
            .toList();
    }

    public Book borrow(String isbn) {
        return store.compute(isbn, (k, existing) -> {
            if (existing == null) throw new NoSuchElementException("Book not found: " + isbn);
            if (!existing.available()) throw new IllegalStateException("Already borrowed: " + isbn);
            return existing.withAvailable(false);
        });
    }
}
```

## 2. REST Controller & JUnit 5 Verification

Expose clean HTTP routes in `BookController` and test business invariants directly with JUnit 5 (no server boot needed for service tests!):

```java
@RestController
@RequestMapping("/api/books")
public class BookController {
    private final LibraryService service;
    public BookController(LibraryService service) { this.service = service; }

    @GetMapping
    public List<Book> search(@RequestParam(defaultValue = "") String author) {
        return service.searchByAuthor(author);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Book create(@RequestBody Book book) { return service.addBook(book); }

    @PostMapping("/{isbn}/borrow")
    public Book borrow(@PathVariable String isbn) { return service.borrow(isbn); }
}
```

```java
class LibraryServiceTest {
    @Test
    void borrowingUnavailableBookThrows() {
        var service = new LibraryService();
        service.addBook(new Book("978-0134685991", "Effective Java", "Joshua Bloch", true));

        assertFalse(service.borrow("978-0134685991").available());
        assertThrows(IllegalStateException.class, () -> service.borrow("978-0134685991"));
    }
}
```

## Watch Out: Non-Atomic Check-Then-Act & Unhandled Exceptions

Calling `if (store.get(isbn).available()) store.put(...)` allows two concurrent borrowers to both check out the same book! Using `store.compute(...)` keeps check-and-update atomic. Also add a `@RestControllerAdvice` handler to map `NoSuchElementException` to HTTP `404` instead of `500`.

## Practice

1. Add a `returnBook(String isbn)` method to `LibraryService` and a `POST /api/books/{isbn}/return` endpoint in `BookController`.
2. Add `@RestControllerAdvice` mapping `NoSuchElementException -> 404` and `IllegalStateException -> 409 Conflict`.
3. Write 3 JUnit 5 tests covering duplicate ISBN rejection, case-insensitive author search, and returning a borrowed book.
