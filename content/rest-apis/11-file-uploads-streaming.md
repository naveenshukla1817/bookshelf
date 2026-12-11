---
title: "11. File Uploads & Streaming"
order: 11
readTime: "10 min"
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

## Practice

1. Explain why checking `file.mimetype === "image/png"` from `multipart/form-data` can be spoofed in one `curl` flag, whereas `fileTypeFromBuffer` catches it.
2. Sequence the 3 HTTP calls involved in a presigned S3 upload flow (Client -> API -> S3 -> API).
3. Add a `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff` header to a file download endpoint.
