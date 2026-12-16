# Phase 9C — Vercel Configuration & Preview Deployment Preparation

**Status:** READY FOR VERCEL PREVIEW DEPLOYMENT (pending account-owner Vercel/Upstash/Resend configuration)  
**Scope:** Production rate-limit hardening, environment configuration checklist, Vercel project settings, mocked contact delivery verification, production build, and Playwright regression validation.  
**Policy:** No commits pushed to GitHub, no Vercel deployments triggered, no account settings modified, and no secrets exposed.

---

## 1. Rate-Limit Changes (`api/contact.ts`)

`api/contact.ts` was updated so rate-limiting behavior is strictly environment-aware:

- **Vercel Production (`process.env.VERCEL_ENV === 'production'`):**
  - Requires persistent shared rate limiting via Upstash Redis (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
  - **Fails closed** if Upstash Redis credentials are missing (`503` with `code: "RATE_LIMIT_UNCONFIGURED"` and `Retry-After: 60`).
  - **Fails closed** if Upstash Redis errors, returns non-OK HTTP status, or times out (`503` with `code: "RATE_LIMIT_UNAVAILABLE"` and `Retry-After: 60`).
  - Does **not** fall back to per-instance in-memory rate limiting in production.
- **Local Development & Vercel Preview (`VERCEL_ENV !== 'production'`):**
  - Uses Upstash Redis when configured, and falls back to the in-memory `isMemoryRateLimited(ip)` limiter (`5` requests per `900` seconds per client IP) when Upstash credentials are absent or unreachable.
- **Preserved Controls:**
  - Server-side field validation (`name`, `email`, `service`, `details`, `consent`), honeypot (`website` field), trusted client IP extraction, and `503 BACKEND_UNCONFIGURED` when neither Resend nor webhook delivery is configured.

---

## 2. Required Vercel Project Settings

Verified against `vercel.json` and local repository configuration:

| Setting | Expected Value | Verification Status |
| :--- | :--- | :--- |
| **GitHub Repository** | `Swapnil-2604/Aaryavart-ventures` | Verified via local git remote |
| **Production Branch** | `main` | Verified locally (`main` branch); Vercel dashboard setting requires manual confirmation |
| **Framework Preset** | `Vite` | Configured in `vercel.json` (`"framework": "vite"`) |
| **Build Command** | `npm run build` | Configured in `vercel.json` (`tsc && vite build`) |
| **Output Directory** | `dist` | Configured in `vercel.json` (`"outputDirectory": "dist"`) |
| **SPA Rewrite** | `/((?!api/).*)` → `/index.html` | Configured in `vercel.json` (preserves `/api/*` serverless routing) |
| **Asset Caching** | `/assets/(.*)` → `public, max-age=31536000, immutable` | Configured in `vercel.json` |
| **Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` | Configured in `vercel.json` |

> Note: Neither `gh` nor `vercel` CLI is installed in this environment, so live Vercel dashboard settings must be confirmed by the account owner before deploying.

---

## 3. Environment-Variable Checklist

Verified against `.env.example` and `api/contact.ts`. **No secret values are stored or printed.**

| Variable | Scope | Preview Requirement | Production Requirement | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `RESEND_API_KEY` | Server-only | Recommended (or use `CONTACT_WEBHOOK_URL`) | **Required** | Never prefix with `VITE_` |
| `CONTACT_FROM_EMAIL` | Server-only | `onboarding@resend.dev` (sandbox) or verified domain | **Required** (verified domain, e.g. `noreply@aaryavartventures.com`) | Defaults to `onboarding@resend.dev` if unset |
| `CONTACT_TO_EMAIL` | Server-only | `projects@aaryavartventures.com` (or test inbox) | **Required** (`projects@aaryavartventures.com`) | Recipient address for enquiries |
| `UPSTASH_REDIS_REST_URL` | Server-only | Optional (falls back to in-memory) | **Required** (fail-closed if missing) | Shared rate-limit store |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only | Optional (falls back to in-memory) | **Required** (fail-closed if missing) | Upstash REST token |
| `CONTACT_WEBHOOK_URL` | Server-only | Optional fallback/parallel delivery | Optional | Alternative/secondary delivery webhook |
| `VITE_CONTACT_ENDPOINT` | Client (optional) | Unset (uses `/api/contact`) | Unset (uses `/api/contact`) | Only needed if API is hosted on a separate origin |

**Environment Separation Recommendation:**
- Keep **Preview** and **Production** environment variables separate in Vercel so preview deployments can use sandbox/test keys (`onboarding@resend.dev` or a test webhook) without polluting production rate-limit keys or sending test enquiries to the live inbox.

---

## 4. Contact Delivery Setup (Resend)

- **Sender Domain:** `onboarding@resend.dev` is Resend's sandbox sender and only delivers to the Resend account owner's verified email. For Production, verify `aaryavartventures.com` in Resend (SPF/DKIM DNS records) and set `CONTACT_FROM_EMAIL` to an address on that domain (e.g., `noreply@aaryavartventures.com`).
- **Recipient:** `CONTACT_TO_EMAIL` defaults to `projects@aaryavartventures.com` in `api/contact.ts`.
- **Error Handling:** Resend/webhook failures return structured `502` responses without exposing API keys or internal stack traces. Unconfigured delivery returns `503 BACKEND_UNCONFIGURED`.

---

## 5. Build, API, SEO & Playwright Test Results

### A. Production Build (`npm run build`)
- **Result:** PASS (exit code `0`, `2.19s`, `56` modules transformed)
- **Generated Bundles:**
  - `dist/index.html` — `3.40 kB`
  - `dist/assets/index-8s8ihjva.css` — `26.67 kB`
  - `dist/assets/MenuDrawer-Cig2zItX.js` — `2.44 kB`
  - `dist/assets/ProjectModal-hKfVxjmD.js` — `5.54 kB`
  - `dist/assets/vendor-motion-BZ3SF4kR.js` — `94.55 kB`
  - `dist/assets/index-D1DeToP9.js` — `261.68 kB`
  - `dist/assets/vendor-three-m1tfWmxa.js` — `504.27 kB`
- **Secret Leak Scan (`dist/`):** `leakedSecretsInDist: []` (0 secrets or server-only env names found in frontend assets).

### B. Mocked Contact API Tests (`test_phase9c_api.mjs`)
- **Result:** PASS (exit code `0`)
- `previewFallbackToBackendCheck`: `{ "status": 503, "code": "BACKEND_UNCONFIGURED" }` (non-production cleanly falls back to in-memory limiter and reaches backend check)
- `prodMissingRedisFailClosed`: `{ "status": 503, "code": "RATE_LIMIT_UNCONFIGURED", "retryAfter": "60" }`
- `prodRedisNetErrorFailClosed`: `{ "status": 503, "code": "RATE_LIMIT_UNAVAILABLE", "retryAfter": "60" }`
- `prodRedis500FailClosed`: `{ "status": 503, "code": "RATE_LIMIT_UNAVAILABLE" }`
- `prodWorkingStatuses` (5 allowed + 6th throttled): `[200, 200, 200, 200, 200, 429]`

### C. Playwright Regression Suite (`validate_phase8a.py`)
- **Result:** PASS (exit code `0`, `errors: []`)
- **Checks:**
  - `liquid_glass`: `active: true`, `scale_restrained_le_4_5: true` (`scale_observed: 1.77`), `restored: true`
  - `project_hover_modal_ok`: `true`
  - `mobile_drawer_scroll_lock`: `locked: true`, `unlocked: true`
  - `reduced_motion_static`: `true`
- **Responsive Overflow Check (7 viewports):**
  - `320x700`, `375x812`, `390x844`, `768x1024`, `1024x768`, `1440x900`, `1920x1080` — all `overflow: false`.

### D. SEO Assets, Direct Routes & Browser History
- **Static SEO Assets (`vite preview`):**
  - `/icon.svg` — HTTP `200`
  - `/og-cover.png` — HTTP `200`
  - `/robots.txt` — HTTP `200`
  - `/sitemap.xml` — HTTP `200`
- **Section Navigation & Browser History (`vite preview`):**
  - Header navigation updated URL to `/projects` → `/contact`; `Back` restored `/projects`; `Forward` restored `/contact`.
- **Direct SPA Routes (`vite dev` SPA fallback):**
  - `/services`, `/projects`, `/contact` loaded directly with `errors: []` (0 console/page errors). Note: `vite preview` alone returns `404` on deep links because static preview does not execute `vercel.json` rewrites; Vercel production/preview will apply `vercel.json` rewrites.

---

## 6. Remaining Manual Actions (Account Owner)

1. Confirm the Vercel project is linked to `Swapnil-2604/Aaryavart-ventures` with Production branch `main`, Framework Preset `Vite`, Build Command `npm run build`, and Output Directory `dist`.
2. Add Preview environment variables (`RESEND_API_KEY` or `CONTACT_WEBHOOK_URL`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`).
3. For Production: provision Upstash Redis and configure `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, verify `aaryavartventures.com` in Resend, and set `CONTACT_FROM_EMAIL` + `RESEND_API_KEY` + `CONTACT_TO_EMAIL`.
4. Authorize GitHub push and Vercel Preview deployment.

---

## 7. Preview Deployment Readiness

**Verdict:** **READY FOR VERCEL PREVIEW DEPLOYMENT** (all code, rate-limit hardening, build, SEO assets, and regression checks pass; awaiting user approval and Vercel env configuration).
