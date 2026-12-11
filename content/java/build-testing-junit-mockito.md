---
title: "26. Build & Testing: Maven, JUnit & Mockito"
order: 26
readTime: "11 min"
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

## Practice

1. Initialize a Maven project (`pom.xml`) or Gradle project (`build.gradle`) with JUnit 5 and run `mvn test`.
2. Write a `@ParameterizedTest` with `@CsvSource` verifying an email validator across 4 valid and invalid inputs.
3. Mock an `EmailClient` interface with Mockito and verify `sendWelcomeEmail(user)` is called exactly once on signup.
