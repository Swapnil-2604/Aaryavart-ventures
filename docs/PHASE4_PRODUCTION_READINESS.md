# Aaryavart Ventures — Phase 4: Production Deployment Readiness

**Date**: 2026-12-15  
**Directory**: `D:\internship data\aaryavart ventures`  
**Overall Launch Decision**: **BLOCKED (Code & Build Ready; Pending Live Credentials, Real Portfolio Media & Authorized Production Deploy)**

---

## 1. Readiness Matrix (Strict Classification)

| Area | Check | Status | Verified Result vs. Assumption |
|---|---|---|---|
| **Contact API** | Server-side validation (`api/contact.ts`) | **PASS** | Verified via `test_contact_api.mjs`: `GET` → `405`, invalid email/body → `400`. |
| **Contact API** | Honeypot spam trap (`website`) | **PASS** | Verified: non-empty `website` returns `400`. |
| **Contact API** | Unconfigured credentials handling | **PASS** | Verified: returns `503` `{ code: "BACKEND_UNCONFIGURED" }` without faking delivery. |
| **Contact API** | Resend & Webhook delivery paths | **PASS (Mocked) / BLOCKED (Live)** | Verified `200` & `502` with mocked `fetch`; live delivery is **BLOCKED** pending `RESEND_API_KEY` or `CONTACT_WEBHOOK_URL`. |
| **Contact API** | Serverless rate limiting | **PASS (Single Instance)** | Verified: `6th` request from same IP returns `429` (`Retry-After: 900`). **Limitation**: in-memory `Map` resets on cold starts / across multiple serverless instances (Upstash Redis / Vercel KV recommended for distributed enforcement). |
| **Security** | Secret isolation in frontend bundle | **PASS** | Verified: `dist/assets/*.js` scan found `0` occurrences of `RESEND_API_KEY`, `CONTACT_WEBHOOK_URL`, `CONTACT_FROM_EMAIL`. |
| **Portfolio** | Real client & production media | **BLOCKED** | All 8 projects in `src/data/projects.ts` are `[PLACEHOLDER]` slots; real `coverImage`, `galleryImages`, and `videoPreviewUrl` assets are not yet supplied. |
| **Portfolio** | Responsive image & video code support | **PASS** | `ProjectArtwork.tsx` implements `srcSet`, `sizes`, `loading="lazy"`, `decoding="async"`, and hover-triggered muted `<video>` (`preload="metadata"`). Real-file video playback on iOS/Android is **NOT TESTED** until `.mp4`/`.webm` assets are supplied. |
| **SEO & Social** | `og-cover.png` (`1200×630`) | **PASS** | Generated `public/og-cover.png` at `1200×630` and updated `og:image` & `twitter:image` in `index.html`. |
| **SEO & Social** | `sitemap.xml`, `robots.txt`, `Organization` JSON-LD | **PASS** | Verified HTTP `200` locally and accurate company-only fields. Live domain `https://aaryavartventures.com` crawlability is **NOT TESTED** until deployed. |
| **Deployment** | `vercel.json` SPA & API routing + security headers | **PASS (Config)** | Updated `vercel.json` to exclude `/api/` from SPA rewrite (`/((?!api/).*)`) and added `nosniff`, `DENY`, `Referrer-Policy`, and `Permissions-Policy` headers. |
| **Deployment** | Live HTTPS, DNS & browser history on deployed domain | **NOT TESTED** | No public deployment was performed (requires user authorization and Vercel project credentials). |

---

## 2. Portfolio Asset Replacement Checklist (8 Placeholder Projects)

All 8 entries in `src/data/projects.ts` are currently `[PLACEHOLDER]` slots. Replace each before public launch:

| ID | Current Slot Title | Collection | Required Assets (`public/media/...`) |
|---|---|---|---|
| `proj-01` | `[PLACEHOLDER] Spatial Commerce Flagship` | Client Projects | `coverImage` (`1600×1000` WebP/AVIF), `galleryImages` (2–4 stills), optional `videoPreviewUrl` (`< 5 MB` `.mp4`), verified case study copy & `credits`. |
| `proj-02` | `[PLACEHOLDER] Kinetic Brand Launch` | Client Projects | `coverImage` (`1600×1000` WebP/AVIF), `galleryImages` (brand & campaign stills), verified scope. |
| `proj-03` | `[PLACEHOLDER] Commercial & Brand Film` | Client Projects | `coverImage` (`1600×1000` WebP/AVIF), `videoPreviewUrl` (muted loop `.mp4`), `credits` (Director, DOP, Colorist). |
| `proj-04` | `[PLACEHOLDER] Founder & Podcast Studio` | Client Projects | `coverImage` (`1600×1000` WebP/AVIF), studio stills, optional episode teaser `.mp4`. |
| `proj-05` | `[PLACEHOLDER] Signature Event Cinema` | Client Projects | `coverImage` (`1600×1000` WebP/AVIF), event photography stills, highlight `.mp4`. |
| `proj-06` | `[PLACEHOLDER] Nocturne in Ochre` | Original Productions | `coverImage` (`1600×1000` WebP/AVIF), AI film frame stills, teaser `.mp4`, internal credits. |
| `proj-07` | `[PLACEHOLDER] Monolith Echoes` | Original Productions | `coverImage` (`1600×1000` WebP/AVIF), 35mm-look stills, teaser `.mp4`, internal credits. |
| `proj-08` | `[PLACEHOLDER] Shader Atelier 01` | Original Productions | `coverImage` (`1600×1000` WebP/AVIF), shader capture `.mp4`, optional `externalUrl` to live lab demo. |

---

## 3. Required Vercel Environment Variables

Configure in **Vercel Project → Settings → Environment Variables** (never commit `.env` to git):

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `RESEND_API_KEY` | Server | Yes (Option A) | Resend API key for transactional email delivery in `api/contact.ts`. |
| `CONTACT_TO_EMAIL` | Server | Recommended | Destination inbox (defaults to `projects@aaryavartventures.com`). |
| `CONTACT_FROM_EMAIL` | Server | Recommended | Verified sender address in Resend (defaults to `onboarding@resend.dev`). |
| `CONTACT_WEBHOOK_URL` | Server | Yes (Option B) | Alternative webhook URL if not using Resend. |
| `VITE_CONTACT_ENDPOINT` | Client | Optional | Leave blank to use `/api/contact` on Vercel, or set to external form endpoint. |

---

## 4. Blocking Items Before Public Launch
1. **Supply Real Portfolio Media & Copy** for the 8 slots in `src/data/projects.ts`.
2. **Set Server Delivery Credentials** (`RESEND_API_KEY` or `CONTACT_WEBHOOK_URL`) in Vercel.
3. **Authorized Production Deploy & Live Verification**: Deploy to Vercel, connect `aaryavartventures.com`, and verify live HTTPS, `/api/contact` delivery, `og-cover.png` social unfurling, and direct-route refreshes.
