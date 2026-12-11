---
title: "27. JDBC, HttpClient & JSON"
order: 27
readTime: "11 min"
level: "Advanced"
---

# JDBC, HttpClient & JSON

Why can concatenating a user's `name` directly into a SQL string hand attackers your entire database—and how does Java's built-in `HttpClient` talk to REST APIs with zero extra HTTP libraries?

## The Mental Model: Safe Boundaries for Databases & APIs

Real Java backends cross two network boundaries constantly: **SQL databases** (via JDBC) and **HTTP JSON APIs** (via `java.net.http.HttpClient` + **Jackson**).

### 1. JDBC with `PreparedStatement` (Zero SQL Injection)

Never build SQL with `"SELECT * FROM users WHERE email = '" + email + "'"`. Always use **`PreparedStatement`** with `?` placeholders so the database driver treats user input strictly as data, never executable SQL—and wrap resources in `try-with-resources`:

```java
import java.sql.*;

String sql = "SELECT id, name FROM books WHERE author = ? AND year >= ?";
try (Connection conn = DriverManager.getConnection(url, user, pass);
     PreparedStatement ps = conn.prepareStatement(sql)) {

    ps.setString(1, authorInput); // Safely bound parameter!
    ps.setInt(2, 2020);

    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {
            System.out.println(rs.getInt("id") + ": " + rs.getString("name"));
        }
    }
}
```

### 2. Modern `HttpClient` (Java 11+) & Jackson JSON

`HttpClient` supports HTTP/2, timeouts, and clean builder syntax out of the box. Pair it with Jackson's `ObjectMapper` to deserialize JSON directly into Java `record` types:

```java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import com.fasterxml.jackson.databind.ObjectMapper;

public record RepoInfo(String name, int stargazers_count) {}

HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(5))
    .build();

HttpRequest req = HttpRequest.newBuilder()
    .uri(URI.create("https://api.github.com/repos/openjdk/jdk"))
    .header("Accept", "application/json")
    .GET()
    .build();

HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());

ObjectMapper mapper = new ObjectMapper();
RepoInfo info = mapper.readValue(res.body(), RepoInfo.class);
```

## Watch Out: Unknown JSON Fields & Unclosed Connections

1. By default, Jackson throws `UnrecognizedPropertyException` when an external API returns extra fields not in your `record`! Configure `mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);` for resilient API clients.
2. Failing to close JDBC `Connection`, `PreparedStatement`, or `ResultSet` exhausts database connection pools fast—always use `try-with-resources`.

## Practice

1. Write a SQLite or PostgreSQL JDBC helper using `PreparedStatement` to insert and query rows safely.
2. Fetch a public JSON endpoint (like `https://api.github.com/users/octocat`) with `HttpClient` and print the HTTP status code and body.
3. Deserialize the JSON response into a `record GitHubUser(String login, int public_repos)` using Jackson `ObjectMapper`.
