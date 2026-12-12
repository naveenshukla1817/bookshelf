---
title: "01. How HTTP & Backends Work"
order: 1
readTime: "5 min"
level: "Beginner"
---

# How HTTP & Backends Work

What actually happens in the 80 milliseconds between typing an API URL and receiving a JSON response—and why does HTTP forget you the instant that response arrives?

## The Mental Model: A Postcard System Over Verified Pipes

Before a single byte of JSON moves, your client and server establish a reliable, encrypted tunnel and exchange structured text envelopes. Think of **DNS** as the phonebook, **TCP/TLS** as sealing an armored envelope, and **HTTP** as a strict postcard format where every request must stand completely on its own.

## From URL to Socket: DNS, TCP & TLS

When a client calls `https://api.example.com/v1/users`:

1. **DNS Lookup**: Resolves `api.example.com` into an IP address (e.g., `93.184.216.34`).
2. **TCP 3-Way Handshake**: Client and server exchange `SYN`, `SYN-ACK`, and `ACK` packets to guarantee ordered, lossless delivery.
3. **TLS Handshake**: For `https://`, both sides verify the server's certificate and negotiate symmetric encryption keys so intermediaries cannot read headers, tokens, or payloads.

```diagram
{
  "type": "flow",
  "title": "HTTP Request -> DNS -> Server -> Response Cycle",
  "caption": "Every API call resolves the host via DNS, opens a TCP/TLS pipe, sends a stateless HTTP frame, and receives a structured response.",
  "nodes": [
    { "id": "client", "label": "Client App", "sub": "URL + Method + Body", "tone": "accent" },
    { "id": "dns", "label": "DNS Lookup", "sub": "Domain -> IP Addr", "tone": "amber" },
    { "id": "socket", "label": "TCP + TLS", "sub": "Socket & Encryption", "tone": "default" },
    { "id": "req", "label": "HTTP Request", "sub": "Start Line + Headers", "tone": "accent" },
    { "id": "server", "label": "API Server", "sub": "Route + Auth + DB", "tone": "emerald" },
    { "id": "res", "label": "HTTP Response", "sub": "201 Created + JSON", "tone": "emerald" }
  ],
  "edges": ["resolve", "connect", "send frame", "process", "reply"]
}
```

## Anatomy of an HTTP Request & Response

HTTP/1.1 messages are plain-text frames split into a **start line**, **headers** (metadata), an empty line, and an optional **body** (payload).

```http
POST /v1/bookmarks HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...

{"url": "https://developer.mozilla.org", "title": "MDN Docs"}
```

And the server replies with a status line, headers, and JSON body:

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Cache-Control: no-store

{"id": "bm_42", "url": "https://developer.mozilla.org", "title": "MDN Docs"}
```

| Part | Request Role | Response Role |
| :--- | :--- | :--- |
| **Start Line** | Method (`GET`, `POST`) + path + version | Version + status code (`200`, `404`) |
| **Headers** | `Host`, `Authorization`, `Accept`, `Content-Type` | `Content-Type`, `Cache-Control`, `Set-Cookie` |
| **Body** | Input payload (JSON, form data, binary) | Output payload (JSON, HTML, bytes) |

## Statelessness: Why Every Request Carries Its Own Context

HTTP is **stateless**: the server keeps zero automatic memory of previous requests. If you log in during Request #1, Request #2 will still fail unless you send credentials (a session cookie or Bearer token) again. Statelessness lets you scale horizontally across 10 servers behind a load balancer without pinning a user to one machine.

## Watch Out: Mixing Up `Content-Type` and `Accept`

Sending a JSON string without `Content-Type: application/json` makes Express or FastAPI skip JSON parsing and leave `req.body` empty (`undefined`). Meanwhile, `Accept` tells the server what format *you* want back (`application/json`), whereas `Content-Type` describes the body *currently inside* that message.

## Key Takeaways

- **Connection before payload**: Every HTTPS request resolves a hostname via DNS, completes a TCP 3-way handshake, and negotiates TLS encryption before sending HTTP text frames.
- **Explicit message framing**: HTTP requests and responses share the same three-part structure—start line, headers, and optional body—separated by a blank line.
- **Stateless by design**: Servers retain no automatic memory between requests, so clients must send auth credentials on every call—enabling effortless horizontal scaling.
- **Headers describe intent and payload**: `Content-Type` declares the format of the body currently in transit, while `Accept` tells the server what response format the client expects.

## Related Chapters

- [02. HTTP Methods, Idempotency & Status Codes](/book/rest-apis/02-methods-status-codes)
- [07. Middleware & CORS Architecture](/book/rest-apis/07-middleware-cors)
- [Networking, Ports & Diagnostics (Linux)](/book/linux/10-networking-ports-diagnostics)

## Practice

1. Run `curl -i https://httpbin.org/get` in your terminal and identify the status line, three response headers, and the body separator.
2. Send a `POST` request with `curl -X POST` and a JSON body both *with* and *without* `-H "Content-Type: application/json"`, and compare how the echoed headers differ.
3. Explain in two sentences why statelessness makes horizontal scaling behind a load balancer dramatically easier.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Running `curl -i https://httpbin.org/get` prints the response headers followed by a blank line (`\r\n\r\n`) and the JSON body:

- **Status line**: `HTTP/2 200` (or `HTTP/1.1 200 OK`)
- **Three response headers**: `content-type: application/json`, `content-length: ...`, and `date: ...` (or `access-control-allow-origin: *`).
- **Body separator**: The single empty line immediately before `{` marks the transition from headers to payload.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Compare the two commands:

```bash
curl -X POST https://httpbin.org/post -d '{"url":"https://example.com"}'
curl -X POST https://httpbin.org/post -H "Content-Type: application/json" -d '{"url":"https://example.com"}'
```

Without `-H "Content-Type: application/json"`, `curl` defaults to `application/x-www-form-urlencoded`, so `httpbin` puts the raw JSON string inside `"form"` and leaves `"json": null`. With the header set, `httpbin` parses the payload into `"json": { "url": "https://example.com" }`.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Because every HTTP request carries its own authentication and context, any backend instance behind a load balancer can handle any request without syncing in-memory session state. You can add, restart, or remove servers dynamically without breaking active users.

</details>
