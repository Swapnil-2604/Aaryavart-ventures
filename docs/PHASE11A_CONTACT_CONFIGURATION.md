# Phase 11A — Contact Infrastructure Configuration Guide

**Status:** CONFIGURATION GUIDE & TEST PLAN READY (Upstash Redis and Resend credentials not yet configured in Vercel; live email delivery **not** yet verified)  
**Target Endpoint:** `api/contact.ts` (`/api/contact`)  
**Policy:** No secrets exposed, no changes to `api/contact.ts`, no DNS modifications, and no Production deployment performed.

---

## 1. Environment Variables & Expected Formats

Verified directly against [`api/contact.ts`](file:///d:/internship%20data/aaryavart%20ventures/api/contact.ts) and [`.env.example`](file:///d:/internship%20data/aaryavart%20ventures/.env.example).

| Variable Name | Scope | Expected Format / Example | Default in Code | Preview Requirement | Production Requirement |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `UPSTASH_REDIS_REST_URL` | Server-only | `https://<endpoint>.upstash.io` (trailing slashes stripped automatically) | None | Optional (falls back to in-memory) | **Required** (fails closed `503 RATE_LIMIT_UNCONFIGURED` if missing) |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only | Upstash REST bearer token string | None | Optional | **Required** (fails closed `503 RATE_LIMIT_UNCONFIGURED` if missing) |
| `RESEND_API_KEY` | Server-only | Resend API key (`re_...`) | None | Recommended (or `CONTACT_WEBHOOK_URL`) | **Required** (for email delivery) |
| `CONTACT_FROM_EMAIL` | Server-only | Verified sender email or `"Aaryavart Ventures <noreply@aaryavartventures.com>"` | `onboarding@resend.dev` | `onboarding@resend.dev` (sandbox) or verified domain | **Required** (verified domain address) |
| `CONTACT_TO_EMAIL` | Server-only | Destination inbox (`projects@aaryavartventures.com`) | `projects@aaryavartventures.com` | Test inbox or `projects@aaryavartventures.com` | **Required** (`projects@aaryavartventures.com`) |
| `CONTACT_WEBHOOK_URL` | Server-only | `https://...` (used only if `RESEND_API_KEY` is unset) | None | Optional | Optional |
| `VITE_CONTACT_ENDPOINT` | Client (build-time) | Leave blank on Vercel (uses same-origin `/api/contact`) | `/api/contact` | Unset | Unset |

> **Security Note:** Never prefix `RESEND_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, or `CONTACT_WEBHOOK_URL` with `VITE_`. Only server-side Vercel Environment Variables are readable by `api/contact.ts`.

---

## 2. Step-by-Step Setup Guide

### A. Upstash Redis (Distributed Rate Limiting)
`api/contact.ts` enforces **5 requests per 15 minutes (`900` seconds)** per client IP under key `aaryavart:contact:rl:<ip>` using Upstash's REST `/pipeline` (`INCR`, `TTL`) and `/expire` endpoints (`2500ms` timeout).

1. Sign in to [Upstash Console](https://console.upstash.com/) and create a new **Redis** database (select a region close to your Vercel Functions region, e.g., `ap-south-1` / `iad1`).
2. Open the database's **REST API** section.
3. Copy **UPSTASH_REDIS_REST_URL** (`https://...upstash.io`) and **UPSTASH_REDIS_REST_TOKEN**.
4. *(Recommended)* Create separate Upstash databases (or separate tokens) for **Preview** and **Production** so preview testing never consumes production rate-limit counters.

### B. Resend (Transactional Email Delivery) & Domain Verification
`api/contact.ts` sends `POST https://api.resend.com/emails` with `from`, `to: [CONTACT_TO_EMAIL]`, `reply_to: <submitter email>`, `subject`, and plain-text body.

1. Sign in to [Resend](https://resend.com/) and navigate to **Domains** → **Add Domain**.
2. Enter `aaryavartventures.com` (or a dedicated subdomain such as `mail.aaryavartventures.com` to isolate reputation).
3. In your domain DNS provider, add the **SPF**, **DKIM**, and **DMARC** records displayed by Resend. *(Do not modify DNS until authorized.)*
4. Wait for Resend to mark the domain status as **Verified**.
5. Navigate to **API Keys** → **Create API Key** (grant **Sending access** scoped to the verified domain if desired) and copy the `re_...` key for `RESEND_API_KEY`.
6. Set `CONTACT_FROM_EMAIL` to an address on the verified domain (e.g., `Aaryavart Ventures <noreply@aaryavartventures.com>`).
   - **Important:** The fallback `onboarding@resend.dev` only delivers to the Resend account owner's own verified email and will fail (`502`) for arbitrary recipient addresses in Production.
7. Set `CONTACT_TO_EMAIL` to `projects@aaryavartventures.com`.

### C. Adding Environment Variables in Vercel
1. Open **Vercel Dashboard** → project **`aaryavartventures`** → **Settings** → **Environment Variables**.
2. Add each variable above and select the target environment explicitly:
   - **Preview:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`.
   - **Production:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`.
3. Keep **Preview** and **Production** values isolated (e.g., preview test inbox / sandbox key vs. live production key).
4. **Redeploy** the Preview (and Production when approved) after saving environment variables, because Vercel binds updated environment variables on new deployments.

---

## 3. Post-Configuration Verification Test Plan

Run these checks **after** configuring the Vercel environment variables and redeploying the Preview:

1. **Invalid Email / Validation Rejection (`400`)**
   - `POST /api/contact` with `{"fullName":"Test User","email":"invalid-email","service":"Digital Marketing","details":"Testing validation rules.","consent":true}`
   - **Expected:** HTTP `400`, `{"error":"Please provide a valid email address."}` (does not invoke Resend).
2. **Redis Connection & 5-Request Rate Limit (`200` × 5 → `429`)**
   - Send 5 valid `POST /api/contact` requests from the same client IP within 15 minutes, followed by a 6th request.
   - **Expected:** Requests 1–5 pass rate limiting; request 6 returns HTTP `429` with `Retry-After: 900` and `{"error":"Too many enquiries from this address. Please try again later."}`.
   - Verify in Upstash Data Browser that key `aaryavart:contact:rl:<ip>` exists with `TTL <= 900`.
3. **Production Fail-Closed Behavior (`503`)**
   - Verified in Phase 9C mocked tests: in `VERCEL_ENV === 'production'`, missing or unreachable Upstash Redis returns HTTP `503` (`RATE_LIMIT_UNCONFIGURED` / `RATE_LIMIT_UNAVAILABLE`) with `Retry-After: 60`.
4. **Resend API Failure Handling (`502`)**
   - If Resend rejects the request (e.g., unverified `CONTACT_FROM_EMAIL` or revoked key), `/api/contact` returns HTTP `502`, `{"error":"Email delivery failed on server."}` without leaking `RESEND_API_KEY`.
5. **Live Test Enquiry Receipt (Requires Explicit User Approval)**
   - With user approval, submit one valid test enquiry via the Preview Contact form or `POST /api/contact`.
   - **Expected:** HTTP `200`, `{"ok":true,"message":"Enquiry delivered."}`, and **confirm actual receipt** of `[Aaryavart Enquiry] <Service> — <Name>` in the `CONTACT_TO_EMAIL` inbox before marking email delivery as verified.
