# Aaryavart Ventures — Phase 9B: Production Blocker Resolution

**Date**: 2026-12-16  
**Directory**: `D:\internship data\aaryavart ventures`

---

## 1. Changes Implemented
1. **Persistent Distributed Rate Limiting (`api/contact.ts`)**:
   - Implemented `checkRateLimit(ip)` using the **Upstash Redis REST API** (`/pipeline` with `INCR` + `TTL`, and `/expire` for `900s` window initialization) via native `fetch` with `2500ms` `AbortSignal.timeout`.
   - **Safe Fallback**: Automatically falls back to the local in-memory sliding-window limiter (`isMemoryRateLimited`) if `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are missing or if Upstash Redis is unreachable/errors.
   - **Trusted Client IP Extraction (`extractClientIp`)**: Prioritizes Vercel's unspoofable `x-vercel-forwarded-for` header, then `x-real-ip`, then the rightmost `x-forwarded-for` entry, sanitizing to `[a-fA-F0-9.:]` (max `45` chars) to prevent Redis key injection.
   - **Clean Error Messaging**: Updated `503 BACKEND_UNCONFIGURED` message to `'Contact delivery is not configured on the server.'` so internal environment variable names are never exposed in API responses.
2. **Environment Variable Documentation (`.env.example`)**:
   - Documented `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` alongside `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `CONTACT_WEBHOOK_URL`, and `VITE_CONTACT_ENDPOINT`.
3. **Vercel Configuration (`vercel.json`)**:
   - Reviewed `vercel.json`; no changes were required (`framework: vite`, `outputDirectory: dist`, `/((?!api/).*)` SPA rewrite, immutable `/assets/*` cache, and security headers remain intact).

---

## 2. Dependencies Added
- **None** (`0` new npm packages added; Upstash Redis REST integration uses standard `fetch`, keeping cold starts minimal and `package.json` lean).

---

## 3. Required Environment Variables (Vercel Project Settings)

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `UPSTASH_REDIS_REST_URL` | Server | Recommended | Upstash Redis REST endpoint for distributed rate limiting across serverless instances. |
| `UPSTASH_REDIS_REST_TOKEN` | Server | Recommended | Upstash Redis REST bearer token (never expose to client). |
| `RESEND_API_KEY` | Server | Yes (Option A) | Resend API key for transactional email delivery. |
| `CONTACT_TO_EMAIL` | Server | Recommended | Recipient inbox (defaults to `projects@aaryavartventures.com`). |
| `CONTACT_FROM_EMAIL` | Server | Recommended | Verified Resend sender address (defaults to `onboarding@resend.dev` for testing; set a verified `aaryavartventures.com` sender for production). |
| `CONTACT_WEBHOOK_URL` | Server | Yes (Option B) | Alternative webhook endpoint if not using Resend. |
| `VITE_CONTACT_ENDPOINT` | Client | Optional | Leave blank to use `/api/contact`. |

---

## 4. Test Results

### Production Build & Bundle Check
- `npm run build` (`tsc && vite build`): Passed in `4.25s` (`56` modules, `0` errors).
- `dist/assets/*.js` secret scan: `leakedSecretsInDist: []`.

### Contact API & Distributed Rate-Limit Suite (`test_phase9b_api.mjs`)
- `method405`: `405`
- `invalidEmail400`: `400`
- `honeypot400`: `400`
- `missingRedisFallback`: `[503, 503, 503, 503, 503, 429]`
- `distributedAcrossTwoInstances` (3 requests on Instance B + 3 on Instance C sharing mocked Upstash REST store): `[503, 503, 503, 503, 503, 429]`
- `redisFailureSafeFallbackStatus` (simulated `ECONNREFUSED`): `503` (safe fallback, no `500` crash)
- `spoofedXffBlockedByVercelIp` (`x-vercel-forwarded-for` vs spoofed `x-forwarded-for`): `429`
- `resendSuccess200`: `200`, `resendFail502`: `502`, `webhookSuccess200`: `200`
- `noSecretNamesIn503`: `true`

---

## 5. Remaining External Configuration & Readiness Assessment
- **Code & Architecture Readiness**: **Ready for Vercel Preview/Production Deployment** (distributed rate limiting, trusted IP extraction, validation, honeypot, and secret isolation implemented and tested).
- **Remaining Account-Owner Actions Before Live Production**:
  1. Create an Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel Environment Variables.
  2. Set `RESEND_API_KEY` + verified domain sender `CONTACT_FROM_EMAIL` (or `CONTACT_WEBHOOK_URL`) in Vercel Environment Variables.
  3. Supply real media/copy for the 8 `[PLACEHOLDER]` slots in `src/data/projects.ts` when ready.
