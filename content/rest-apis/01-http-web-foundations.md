---
title: "01. How HTTP & Backends Work"
order: 1
readTime: "8 min"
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

## Practice

1. Run `curl -i https://httpbin.org/get` in your terminal and identify the status line, three response headers, and the body separator.
2. Send a `POST` request with `curl -X POST` and a JSON body both *with* and *without* `-H "Content-Type: application/json"`, and compare how the echoed headers differ.
3. Explain in two sentences why statelessness makes horizontal scaling behind a load balancer dramatically easier.
