---
title: "26. Build & Testing: Maven, JUnit & Mockito"
order: 26
readTime: "4 min"
level: "Advanced"
---

# Build & Testing: Maven, JUnit & Mockito

How can you test a `CheckoutService` that charges credit cards without hitting Stripe's live servers—and why do professional Java teams refuse to manage `.jar` dependencies manually?

## The Mental Model: Reproducible Builds + Isolated Unit Tests

Manual `javac -cp lib/*.jar` breaks down the moment your project depends on JUnit, Jackson, and a database driver. **Maven** (`pom.xml`) and **Gradle** (`build.gradle`) download dependencies from Maven Central, compile `src/main/java`, and run `src/test/java` with one command (`mvn test` or `./gradlew test`).

```xml
<!-- pom.xml excerpt -->
<dependencies>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.11.0</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.mockito</groupId>
        <artifactId>mockito-core</artifactId>
        <version>5.14.0</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

## JUnit 5: `@BeforeEach` & `@ParameterizedTest`

Reset shared test fixtures cleanly with `@BeforeEach`, and eliminate copy-pasted test methods with `@ParameterizedTest` + `@CsvSource`:

```java
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class DiscountCalculatorTest {
    private DiscountCalculator calc;

    @BeforeEach
    void setUp() {
        calc = new DiscountCalculator(); // Fresh instance per test
    }

    @ParameterizedTest
    @CsvSource({"100.0, 10, 90.0", "50.0, 0, 50.0"})
    void appliesPercentageDiscount(double price, int pct, double expected) {
        assertEquals(expected, calc.apply(price, pct), 0.001);
    }
}
```

## Mocking Dependencies with Mockito

Real services talk to databases and HTTP APIs. **Mockito** creates fake collaborators (`mock(...)`), lets you stub return values (`when(...).thenReturn(...)`), and verifies interactions (`verify(...)`):

```java
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

@Test
void checkoutSendsReceiptWhenPaymentSucceeds() {
    PaymentGateway gateway = mock(PaymentGateway.class);
    when(gateway.charge(49.99)).thenReturn(true);

    CheckoutService service = new CheckoutService(gateway);
    boolean ok = service.pay(49.99);

    assertTrue(ok);
    verify(gateway, times(1)).charge(49.99);
}
```

## Watch Out: Testing Mocks Instead of Behavior & `assertEquals` Order

1. Over-mocking value objects (`record`, `List`, `String`) makes brittle tests—only mock external boundaries (DB, HTTP, clock).
2. In JUnit 5, `assertEquals(expected, actual)` puts **`expected` first**—reversing them produces confusing failure messages when a test breaks.

## Key Takeaways

- Maven (`pom.xml`) and Gradle (`build.gradle`) automate dependency resolution, compilation, and test execution (`mvn test` / `./gradlew test`).
- JUnit 5 `@BeforeEach` prepares a fresh fixture per test, while `@ParameterizedTest` + `@CsvSource` removes repetitive test boilerplate.
- Mockito isolates units from external dependencies (databases, HTTP clients, payment gateways) using `mock()`, `when(...).thenReturn(...)`, and `verify(...)`.
- Only mock external boundaries (not simple value objects), and always pass `expected` before `actual` in `assertEquals(expected, actual)`.

## Related Chapters

- [01. Setup, JDK & Project Structure](/book/java/00-setup-jdk-structure)
- [25. Concurrency, Executors & Unit Testing](/book/java/12-concurrency-testing)
- [30. Capstone: Library Management REST App](/book/java/capstone-library-rest)

## Practice

1. Initialize a Maven project (`pom.xml`) or Gradle project (`build.gradle`) with JUnit 5 and run `mvn test`.
2. Write a `@ParameterizedTest` with `@CsvSource` verifying an email validator across 4 valid and invalid inputs.
3. Mock an `EmailClient` interface with Mockito and verify `sendWelcomeEmail(user)` is called exactly once on signup.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Create a `pom.xml` with `junit-jupiter` in `<scope>test</scope>` and `maven-surefire-plugin`, place tests under `src/test/java/...`, and run:

```bash
mvn test
```

Maven downloads JUnit 5 from Maven Central, compiles `src/main/java` and `src/test/java`, and executes all `@Test` methods.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```java
@ParameterizedTest
@CsvSource({
    "ada@example.com, true",
    "dev.ops@acme.io, true",
    "missing-at.com, false",
    "'', false"
})
void validatesEmails(String email, boolean expected) {
    assertEquals(expected, EmailValidator.isValid(email));
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```java
@Test
void signupSendsWelcomeEmailOnce() {
    EmailClient client = mock(EmailClient.class);
    SignupService service = new SignupService(client);

    service.register("maya@example.com");

    verify(client, times(1)).sendWelcomeEmail("maya@example.com");
    verifyNoMoreInteractions(client);
}
```

</details>
