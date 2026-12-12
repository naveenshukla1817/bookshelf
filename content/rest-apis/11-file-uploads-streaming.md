---
title: "11. File Uploads & Streaming"
order: 11
readTime: "5 min"
level: "Intermediate"
---

# File Uploads & Streaming

Why does buffering a 2 GB video upload in Node.js RAM crash your entire API server—and how do production backends accept gigabyte files using almost zero server memory?

## The Mental Model: Bucket Brigade vs. Loading Dock Pass

Buffering a file in memory (`fs.readFile`) is like trying to hold an entire swimming pool in one bucket before pouring it out. **Streaming** passes chunks through a hose using constant memory (`~64 KB`). Better yet, **presigned S3 URLs** hand the browser a 60-second loading dock pass so it uploads straight to object storage without touching your API server at all.

## Server-Side `multipart/form-data` With Strict Limits

For small uploads (like avatars under 5 MB), stream through `multer` (or `busboy`) with strict size limits and **magic-byte verification**—never trust `file.originalname` or the client-supplied `Content-Type`:

```javascript
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB max
});

app.post("/v1/avatar", requireAuth, upload.single("avatar"), async (req, res) => {
  if (!req.file) return res.status(400).json({ title: "No file uploaded", status: 400 });

  // Inspect actual binary magic bytes (e.g., PNG/JPEG), not filename!
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/png", "image/jpeg", "image/webp"].includes(detected.mime)) {
    return res.status(415).json({ title: "Unsupported Media Type", status: 415 });
  }

  // Generate a random UUID filename; never use req.file.originalname on disk
  const key = `avatars/${req.user.sub}/${crypto.randomUUID()}.${detected.ext}`;
  await s3.putObject(key, req.file.buffer, detected.mime);
  res.status(201).json({ key });
});
```

## Direct-to-S3 Presigned URLs (Zero Server Bandwidth)

For large files (videos, PDFs, datasets), your API only verifies permissions and signs a short-lived upload URL:

```javascript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

app.post("/v1/uploads/presign", requireAuth, async (req, res) => {
  const key = `uploads/${req.user.sub}/${crypto.randomUUID()}.pdf`;
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ContentType: "application/pdf",
    ContentLength: req.body.sizeBytes, // Locks exact size
  });
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });
  res.json({ uploadUrl, key });
});
```

## Streaming Downloads Back to Clients

When serving exports or private files through your API, pipe the stream with `pipeline` so backpressure is handled automatically:

```javascript
import { pipeline } from "node:stream/promises";
import fs from "node:fs";

app.get("/v1/reports/:id/download", requireAuth, async (req, res) => {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="report.csv"');
  await pipeline(fs.createReadStream("/tmp/report.csv"), res);
});
```

## Watch Out: Path Traversal & Stored XSS via Filenames

Writing `path.join("/uploads", req.file.originalname)` lets an attacker name a file `../../.env` and overwrite server config. Similarly, serving user-uploaded `.svg` or `.html` files inline on your API domain executes JavaScript in your origin (XSS)—always rename files to UUIDs and serve user uploads from a separate sandboxed domain with `Content-Disposition: attachment`.

## Key Takeaways

- **Never buffer giant uploads in RAM**: Use Node.js streams (`pipeline`) for bounded transfers or **presigned S3 URLs** so large files bypass your API server completely.
- **Inspect binary magic bytes**: Validate uploaded file types with `fileTypeFromBuffer` rather than trusting `originalname` or client-supplied `Content-Type`.
- **Prevent path traversal & stored XSS**: Rename saved uploads to random UUIDs, set `X-Content-Type-Options: nosniff`, and serve user files from a separate sandboxed domain.
- **Handle backpressure on downloads**: Use `stream/promises` `pipeline()` so slow clients don't overwhelm server memory.

## Related Chapters

- [05. Request Validation & Input Contracts](/book/rest-apis/05-validation-sanitization)
- [14. Webhooks & Background Queues](/book/rest-apis/14-webhooks-background-jobs)
- [16. API Security & OWASP Top 10](/book/rest-apis/16-api-security-owasp)

## Practice

1. Explain why checking `file.mimetype === "image/png"` from `multipart/form-data` can be spoofed in one `curl` flag, whereas `fileTypeFromBuffer` catches it.
2. Sequence the 3 HTTP calls involved in a presigned S3 upload flow (Client -> API -> S3 -> API).
3. Add a `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff` header to a file download endpoint.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

`file.mimetype` comes straight from the client's `Content-Type` part header, which anyone can forge via `curl -F "avatar=@shell.html;type=image/png"`. By contrast, `fileTypeFromBuffer` reads the leading **magic bytes** of the binary buffer (`89 50 4E 47` for PNG) and rejects disguised HTML or executable payloads with `415 Unsupported Media Type`.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

1. **Client -> API**: `POST /v1/uploads/presign` (authenticated) requesting permission and receiving `{ uploadUrl, key }`.
2. **Client -> S3**: `PUT <uploadUrl>` sending the raw binary file directly to object storage (zero API bandwidth).
3. **Client -> API**: `POST /v1/uploads/complete` (with `{ key }`) so the API verifies the object exists in S3 and saves its metadata in Postgres.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```javascript
app.get("/v1/reports/:id/download", requireAuth, async (req, res) => {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="report.csv"');
  res.setHeader("X-Content-Type-Options", "nosniff");
  await pipeline(fs.createReadStream("/tmp/report.csv"), res);
});
```

`Content-Disposition: attachment` forces download rather than inline execution, and `nosniff` stops browsers from MIME-guessing HTML/JS out of non-HTML payloads.

</details>
