---
title: "28. Deploy & Publish"
order: 28
readTime: "9 min"
level: "Advanced"
---

# Deploy & Publish

Your site looks flawless on `127.0.0.1:5500`—how do you push it to a live `https://` URL with free global CDN hosting, a custom domain, and a 95+ Lighthouse score?

## The Mental Model: Static Hosts Are Global CDNs

An HTML5 site does not need an expensive server running 24/7. Static hosting platforms—**GitHub Pages**, **Netlify**, and **Vercel**—copy your `index.html`, CSS, JS, and assets onto edge servers worldwide, automatically provision **HTTPS** certificates, and redeploy every time you `git push`.

## Picking a Static Deployment Workflow

| Platform | Deployment Trigger | Custom Domain & HTTPS | Best For |
| :--- | :--- | :--- | :--- |
| **GitHub Pages** | Push to `main` or `gh-pages` branch | Free auto-TLS (`CNAME`) | Open-source docs, personal portfolios |
| **Netlify** | Git push or drag-and-drop folder | Free Let's Encrypt TLS | Quick static previews, form handling |
| **Vercel** | Git push or `npx vercel` CLI | Free edge SSL + preview URLs | Instant PR previews, Next.js/static apps |

```bash
# Quick deployment via Git + GitHub Pages or Vercel CLI
git init
git add .
git commit -m "Initial portfolio release"
git branch -M main
git remote add origin https://github.com/yourname/portfolio.git
git push -u origin main

# Or deploy directly from terminal with Vercel:
npx vercel --prod
```

## Custom Domains, DNS & HTTPS

To connect `yourname.dev` instead of `yourname.github.io`:
1. Add the custom domain in your host's dashboard.
2. At your DNS registrar, point an **`A` record** (or `ALIAS`/`ANAME` for apex `yourname.dev`) and a **`CNAME` record** (`www` → `yourname.github.io`).
3. Enable **Enforce HTTPS** so HTTP visitors redirect automatically to encrypted TLS—essential for Service Workers, Geolocation, and Clipboard APIs.

## Pre-Launch Lighthouse Audit Workflow

Before sharing your URL on a résumé, run **Lighthouse** in an **Incognito** Chrome window (`DevTools → Lighthouse → Analyze page load`):
- **Performance**: Check LCP (`< 2.5 s`), CLS (`< 0.1`), and compressed `.webp` images.
- **Accessibility**: Aim for **100**—verify `alt`, contrast, labels, and heading order.
- **Best Practices**: Confirm HTTPS, valid `<!DOCTYPE html>`, and zero console errors.
- **SEO**: Verify `<title>`, `<meta name="description">`, and `robots.txt` are valid.

## Watch Out: Hardcoding Localhost or Case-Mismatched File Paths

On Windows and macOS, `Images/Hero.PNG` and `images/hero.png` resolve to the same file—but Linux CDN servers powering GitHub Pages, Netlify, and Vercel are **case-sensitive**! A single uppercase mismatch works locally and explodes into a `404` in production. Use lowercase filenames everywhere.

## Practice

1. Push your project folder to a GitHub repository and enable **GitHub Pages** (or deploy via Netlify/Vercel) to get a live `https://` URL.
2. Run a Lighthouse audit in Incognito mode across Performance, Accessibility, Best Practices, and SEO, and fix every flagged warning.
3. Inspect your live site's **Network** tab to verify HTTPS status, gzip/brotli compression, and zero `404` asset errors.
