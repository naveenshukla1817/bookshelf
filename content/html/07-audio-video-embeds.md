---
title: "17. Audio, Video & Embeds"
order: 17
readTime: "8 min"
level: "Intermediate"
---

# Audio, Video & Embeds

Why do autoplaying videos with sound get silently blocked by Chrome and Safari—and how do you embed YouTube videos or audio safely without slowing down page load?

## The Mental Model: Native Players & Sandboxed Windows

HTML5 lets browsers play audio and video natively without third-party plugins. For external content (maps, YouTube, interactive sandboxes), `<iframe>` opens a **controlled mini-browser window** inside your page.

## Native `<video>` and `<audio>`

```html
<video controls width="720" poster="thumb.jpg" preload="metadata">
  <source src="lesson.webm" type="video/webm" />
  <source src="lesson.mp4" type="video/mp4" />
  <track kind="captions" src="captions-en.vtt" srclang="en" label="English" default />
  Your browser does not support embedded video.
</video>

<audio controls preload="none">
  <source src="podcast.ogg" type="audio/ogg" />
  <source src="podcast.mp3" type="audio/mpeg" />
</audio>
```

- `preload="metadata"` fetches duration & dimensions without downloading the full video file upfront.
- Browsers allow `autoplay` **only when paired with `muted`** (and `playsinline` on iOS).
- `<track kind="captions">` makes spoken content accessible to deaf users and readable when muted!

## Embedding External Pages With `<iframe>`

```html
<iframe
  src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
  title="HTML5 Tutorial Video"
  width="560"
  height="315"
  loading="lazy"
  sandbox="allow-scripts allow-same-origin"
  allowfullscreen
></iframe>
```

Always set `title="..."` on every `<iframe>` (for screen readers) and `loading="lazy"` so offscreen embeds never delay initial page load.

## Watch Out: Missing `sandbox` or `autoplay` Without `muted`

Leaving off `muted` on an `autoplay` hero video makes browsers reject playback altogether. And embedding untrusted pages without `sandbox` lets them run popups or top-frame redirects.

## Practice

1. Create a `<video>` player with `poster`, two `<source>` formats (`webm` + `mp4`), and an English `<track kind="captions">`.
2. Embed a map or video inside a lazy-loaded `<iframe>` with a descriptive `title`.
3. Test `<video autoplay muted loop playsinline>` vs `<video autoplay>` in your browser to see autoplay policies in action.
