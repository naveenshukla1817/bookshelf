---
title: "28. Spring Boot Intro"
order: 28
readTime: "4 min"
level: "Advanced"
---

# Spring Boot Intro

How does Spring Boot start an embedded web server, wire your classes together, and serialize Java records into JSON HTTP endpoints with just a handful of annotations?

## The Mental Model: Inversion of Control (IoC) & Auto-Configuration

In plain Java, your `main` method manually constructs `new Repository()`, passes it into `new Service(repo)`, and wires up HTTP routing. **Spring Boot** flips that around (**Inversion of Control**): it scans your package for annotated classes (**beans**), creates them once, and injects dependencies via constructors automatically!

| Annotation | Role in Layered Architecture |
| :--- | :--- |
| `@SpringBootApplication` | Entry point enabling component scan & auto-config |
| `@RestController` | Marks class as HTTP JSON API handler |
| `@Service` | Marks business logic class as a Spring-managed bean |
| `@GetMapping` / `@PostMapping` | Maps HTTP `GET` / `POST` routes to Java methods |

```java
// 1. Business layer bean
@Service
public class BookService {
    private final List<Book> catalog = new ArrayList<>(List.of(
        new Book(1L, "Effective Java", "Joshua Bloch")
    ));

    public List<Book> findAll() { return List.copyOf(catalog); }
    public Book add(Book book) { catalog.add(book); return book; }
}

// 2. Web controller with constructor injection
@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService service;

    public BookController(BookService service) { // Auto-injected!
        this.service = service;
    }

    @GetMapping
    public List<Book> list() {
        return service.findAll(); // Jackson converts to JSON automatically
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Book create(@RequestBody Book incoming) {
        return service.add(incoming);
    }
}
```

## Configuration via `application.properties`

Avoid hardcoding ports or database URLs in Java code—put them in `src/main/resources/application.properties`:

```properties
server.port=8080
spring.application.name=library-api
logging.level.com.acme=DEBUG
```

## Watch Out: Field `@Autowired` & Mutable Shared State in Singletons

1. Avoid `@Autowired` directly on `private` fields—it hides dependencies and makes unit testing without Spring harder. Always use **constructor injection** (Spring injects a single constructor automatically without needing `@Autowired`).
2. Spring `@Service` beans are **singletons** shared across all HTTP requests! Storing mutable fields without thread safety causes race conditions—use `ConcurrentHashMap` or a real database.

## Key Takeaways

- Spring Boot uses **Inversion of Control (IoC)** to scan `@Service` and `@RestController` beans, manage singleton lifecycles, and wire dependencies automatically.
- Always prefer **constructor injection** over field `@Autowired` so dependencies remain explicit, immutable (`final`), and easy to unit-test.
- Externalize ports, app settings, and log levels inside `src/main/resources/application.properties` instead of hardcoding values in Java.
- Because `@Service` beans are singletons shared across concurrent HTTP requests, keep shared state thread-safe (`ConcurrentHashMap` or a database).

## Related Chapters

- [30. Capstone: Library Management REST App](/book/java/capstone-library-rest)
- [27. JDBC, HttpClient & JSON](/book/java/jdbc-http-json)
- [04. Building Your First Server (REST APIs)](/book/rest-apis/04-building-first-server)

## Practice

1. Generate a Spring Boot Web project (via `start.spring.io`) and run the main class on port `8080`.
2. Add a `@GetMapping("/api/health")` endpoint returning a Java `record Health(String status, Instant time)`.
3. Create a `GreetingService` (`@Service`) injected into your controller and read a custom message from `application.properties` using `@Value("${app.greeting:Hello}")`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Select **Maven**, **Java 21**, and the **Spring Web** dependency on `start.spring.io`, unzip, and run:

```bash
./mvnw spring-boot:run
```

By default, embedded Tomcat starts on `http://localhost:8080`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Jackson serializes `record` components and `Instant` automatically into JSON:

```java
public record Health(String status, Instant time) {}

@GetMapping("/api/health")
public Health health() {
    return new Health("UP", Instant.now());
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Inject the property via the service constructor so it remains easy to test:

```java
@Service
public class GreetingService {
    private final String greeting;

    public GreetingService(@Value("${app.greeting:Hello}") String greeting) {
        this.greeting = greeting;
    }

    public String greet(String name) {
        return greeting + ", " + name + "!";
    }
}
```

</details>
