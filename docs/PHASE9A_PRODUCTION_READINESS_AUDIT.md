# Aaryavart Ventures — Phase 9A: GitHub & Vercel Production Readiness Audit

**Audit Date**: 2026-12-16  
**Project Directory**: `D:\internship data\aaryavart ventures`  
**Audit Mode**: Strictly read-only (no files modified, no deploys, no branch changes, no secret exposure)

---

## Executive Summary & Final Readiness Score: **7.8 / 10**

The local codebase, Vite + React + Three.js production build, `vercel.json` routing/headers, SEO metadata, and `api/contact.ts` validation/honeypot logic are cleanly structured for Vercel deployment. Live deployment readiness is **blocked on external account configuration & verification** (Vercel environment variables for `api/contact.ts`, persistent serverless rate limiting if desired, and unverified GitHub/Vercel account-level settings since `gh` and `vercel` CLIs are not installed locally).

---

## 1. Local Git Repository Findings — **PASS**
- **Current Branch**: `main` tracking `origin/main` (`Your branch is up to date with 'origin/main'`).
- **Working Tree Status**: Clean (`nothing to commit, working tree clean`).
- **Latest Commit**: `4b578d1` (`Merge branch 'main' of https://github.com/Swapnil-2604/Aaryavart-ventures`).
- **Remote**: `origin` → `https://github.com/Swapnil-2604/Aaryavart-ventures.git`.
- **`.gitignore` & Secret Hygiene**:
  - `.gitignore` excludes `node_modules/`, `dist/`, `dist-ssr/`, `.env`, `.env.local`, `.env.*.local`, `*.local`, editor/OS artifacts.
  - `git ls-files .env*` returns only `.env.example`; no `.env` file exists on disk (`Test-Path .env` → `False`) and no credentials are tracked.
  - No `.github/` workflows directory exists (`Test-Path .github` → `False`).

---

## 2. GitHub Repository Findings — **NOT VERIFIED**
- **Identified Repository**: `Swapnil-2604/Aaryavart-ventures` (`https://github.com/Swapnil-2604/Aaryavart-ventures.git`).
- **Repository Structure**: Valid root `package.json`, `vite.config.ts`, `vercel.json`, `index.html`, `public/`, `src/`, and `api/contact.ts` for zero-config Vercel Git integration.
- **Unverified Items**: `gh` CLI is not installed locally; therefore repository visibility (public/private), branch protection rules, security/Dependabot settings, and GitHub-to-Vercel app integration status **could not be independently verified**.

---

## 3. Vercel Configuration Findings — **PASS**
Inspected `vercel.json`, `vite.config.ts`, and `package.json`:
- **Framework & Build**: `"framework": "vite"`, `"buildCommand": "npm run build"`, `"outputDirectory": "dist"`.
- **SPA & API Routing**: `"source": "/((?!api/).*)"` → `"/index.html"` cleanly excludes `/api/*` so `/api/contact` routes to the serverless function while `/`, `/projects`, `/services`, `/contact` (and page refreshes) serve `index.html`.
- **Caching & Security Headers**:
  - `/assets/(.*)` → `Cache-Control: public, max-age=31536000, immutable`
  - `/(.*)` → `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 4. Environment Variables Status — **NEEDS CONFIGURATION**
- **Documented in `.env.example`**:
  - `VITE_CONTACT_ENDPOINT` (optional client override; defaults to `/api/contact`)
  - `RESEND_API_KEY` (server-only, Option A)
  - `CONTACT_TO_EMAIL` (server-only, defaults to `projects@aaryavartventures.com`)
  - `CONTACT_FROM_EMAIL` (server-only, defaults to `onboarding@resend.dev`)
  - `CONTACT_WEBHOOK_URL` (server-only, Option B)
- **Live Vercel Environments (Production / Preview / Development)**: **NOT VERIFIED** (`vercel` CLI is not installed locally; account owner must verify presence in Vercel Project Settings → Environment Variables).

---

## 5. Contact API Security Findings (`api/contact.ts`) — **PASS (with Serverless Rate-Limit Caveat)**
- **Method & JSON Parsing**: Rejects non-`POST` (`405`) and invalid JSON (`400`).
- **Server-Side Validation**: Enforces length bounds on `fullName` (`2–120`), regex + length on `email` (`<= 180`), `ALLOWED_SERVICES` whitelist, `details` (`10–4000`), and `consent === true`.
- **Honeypot Protection**: Non-empty `website` field returns `400`.
- **Delivery & Error Handling**: Uses `RESEND_API_KEY` or `CONTACT_WEBHOOK_URL` server-side; returns `502` on upstream failure and `503` (`BACKEND_UNCONFIGURED`) when unconfigured without exposing secrets.
- **CORS / Origin**: Same-origin `/api/contact` (no wildcard CORS headers needed for same-origin SPA; no `Access-Control-Allow-Origin: *`).
- **Critical Serverless Rate-Limiter Limitation**:
  - `rateBuckets = new Map<string, number[]>()` is **in-memory per serverless instance**. On Vercel, cold starts and horizontal scaling across multiple lambdas reset or fragment this map, so it is **not reliable for strict distributed rate limiting**.
  - **Recommended Upgrade (Not Implemented)**: Replace with a shared store such as **Upstash Redis** (`@upstash/ratelimit`) or **Vercel KV** keyed by trusted `x-forwarded-for` / `x-real-ip`.

---

## 6. SEO & Production Assets Findings — **PASS**
- **Consistent Domain (`https://aaryavartventures.com`)**: Verified across `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, `Organization` JSON-LD), `public/robots.txt`, and `public/sitemap.xml`.
- **Assets Present**: `public/icon.svg`, `public/og-cover.png` (`1200×630`), `public/robots.txt`, `public/sitemap.xml`.
- **JSON-LD**: Contains only verified company name, URL, email, description, and service capabilities (`knowsAbout`).

---

## 7. Production Build Results (`npm run build`) — **PASS**
- `tsc && vite build` succeeded in `2.21s` with `0` TypeScript or Vite errors (`56` modules transformed):
  - `dist/index.html`: `3.40 kB` (`1.16 kB` gzip)
  - `dist/assets/index-8s8ihjva.css`: `26.67 kB` (`5.87 kB` gzip)
  - `dist/assets/index-D1DeToP9.js`: `261.68 kB` (`87.54 kB` gzip)
  - `dist/assets/vendor-motion-BZ3SF4kR.js`: `94.55 kB` (`34.33 kB` gzip)
  - `dist/assets/vendor-three-m1tfWmxa.js`: `504.27 kB` (`128.84 kB` gzip) *(triggers Vite's >500 kB chunk advisory; `128.84 kB` gzipped)*
  - Lazy chunks: `MenuDrawer` `2.44 kB`, `ProjectModal` `5.54 kB`

---

## 8. Readiness Checklist

| Item | Status |
|---|---|
| Local Git cleanliness & `.gitignore` | **PASS** |
| Production build (`tsc && vite build`) | **PASS** |
| `vercel.json` SPA/API rewrites & security headers | **PASS** |
| SEO metadata, `og-cover.png`, `sitemap.xml`, `robots.txt` | **PASS** |
| `api/contact.ts` validation & honeypot | **PASS** |
| Serverless distributed rate limiting | **NEEDS CONFIGURATION** (in-memory only) |
| Vercel env vars (`RESEND_API_KEY` / `CONTACT_WEBHOOK_URL`) | **NEEDS CONFIGURATION** |
| GitHub repo settings & Vercel integration | **NOT VERIFIED** (`gh`/`vercel` CLI absent) |
| Live HTTPS, DNS & live `/api/contact` delivery | **NOT VERIFIED** (not deployed) |

---

## 9. Deployment Blockers & Recommended Sequence

### Critical Blockers (Require Account-Owner Action)
1. Configure `RESEND_API_KEY` + verified `CONTACT_FROM_EMAIL` (or `CONTACT_WEBHOOK_URL`) in Vercel Project Environment Variables.
2. Replace the 8 `[PLACEHOLDER]` portfolio entries in `src/data/projects.ts` when real client/production media is ready (if launching with live portfolio).

### Recommended Deployment Sequence
1. Connect `Swapnil-2604/Aaryavart-ventures` (`main`) in Vercel Dashboard (`Framework: Vite`, `Build: npm run build`, `Output: dist`).
2. Add server-only environment variables (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, or `CONTACT_WEBHOOK_URL`) to Production & Preview environments.
3. Deploy Preview first; verify `/`, `/services`, `/projects`, `/contact`, direct-route refresh, `/og-cover.png`, and a controlled `/api/contact` test.
4. Bind custom domain `aaryavartventures.com` in Vercel, verify HTTPS + security headers, and promote to Production.
5. *(Optional Improvement)* Upgrade `api/contact.ts` rate limiting to Upstash Redis / Vercel KV before high-traffic campaigns.
