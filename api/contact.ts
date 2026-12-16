const ALLOWED_SERVICES = new Set([
  'Digital Marketing',
  'Branding & Creative Campaigns',
  'Website & Web Development',
  'Web Applications',
  'Commercial & Corporate Films',
  'Photography & Video Production',
  'AI Filmmaking',
  'Other',
]);

// Sliding window rate limit: 5 requests per 15 minutes
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_WINDOW_SEC = 900;
const MAX_REQUESTS = 5;

// Fallback in-memory bucket (used when Redis is unconfigured or temporarily unreachable)
const rateBuckets = new Map<string, number[]>();

function isMemoryRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

/**
 * Extract client IP from Vercel-trusted proxy headers first.
 * Sanitizes to safe IPv4/IPv6 characters to prevent Redis key injection.
 */
function extractClientIp(request: Request): string {
  const vercelIp = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const forwardedTail = request.headers.get('x-forwarded-for')?.split(',').pop()?.trim();

  const raw = vercelIp || realIp || forwardedTail || 'unknown';
  const sanitized = raw.replace(/[^a-fA-F0-9.:]/g, '').slice(0, 45);
  return sanitized || 'unknown';
}

type RateLimitOutcome =
  | { allowed: true }
  | { allowed: false; reason: 'rate_limited' }
  | { allowed: false; reason: 'unavailable'; code: 'RATE_LIMIT_UNCONFIGURED' | 'RATE_LIMIT_UNAVAILABLE' };

/**
 * Distributed rate limiter backed by Upstash Redis REST API.
 * - In Vercel production (`VERCEL_ENV === 'production'`), fails closed (503) if
 *   Upstash credentials are missing or Redis is unreachable.
 * - In local development / preview, falls back safely to the in-memory limiter.
 */
async function checkRateLimit(ip: string): Promise<RateLimitOutcome> {
  const isProduction = process.env.VERCEL_ENV === 'production';
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, '');
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    if (isProduction) {
      return { allowed: false, reason: 'unavailable', code: 'RATE_LIMIT_UNCONFIGURED' };
    }
    return isMemoryRateLimited(ip) ? { allowed: false, reason: 'rate_limited' } : { allowed: true };
  }

  const key = `aaryavart:contact:rl:${ip}`;

  try {
    const res = await fetch(`${redisUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['TTL', key],
      ]),
      signal: AbortSignal.timeout(2500),
    });

    if (!res.ok) {
      if (isProduction) {
        return { allowed: false, reason: 'unavailable', code: 'RATE_LIMIT_UNAVAILABLE' };
      }
      return isMemoryRateLimited(ip) ? { allowed: false, reason: 'rate_limited' } : { allowed: true };
    }

    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 0);
    const ttl = Number(data?.[1]?.result ?? -1);

    if (count === 1 || ttl < 0) {
      await fetch(`${redisUrl}/expire/${encodeURIComponent(key)}/${RATE_WINDOW_SEC}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
        signal: AbortSignal.timeout(1500),
      }).catch(() => {});
    }

    return count > MAX_REQUESTS ? { allowed: false, reason: 'rate_limited' } : { allowed: true };
  } catch {
    if (isProduction) {
      return { allowed: false, reason: 'unavailable', code: 'RATE_LIMIT_UNAVAILABLE' };
    }
    return isMemoryRateLimited(ip) ? { allowed: false, reason: 'rate_limited' } : { allowed: true };
  }
}

function jsonResponse(body: unknown, status: number, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const ip = extractClientIp(request);
    const rateCheck = await checkRateLimit(ip);

    if (!rateCheck.allowed) {
      if (rateCheck.reason === 'unavailable') {
        return jsonResponse(
          {
            code: rateCheck.code,
            error: 'Service temporarily unavailable. Please try again shortly.',
          },
          503,
          { 'Retry-After': '60' }
        );
      }
      return jsonResponse(
        { error: 'Too many enquiries from this address. Please try again later.' },
        429,
        { 'Retry-After': String(RATE_WINDOW_SEC) }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }

    // Honeypot spam trap
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return jsonResponse({ error: 'Spam check failed' }, 400);
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const service = typeof body.service === 'string' ? body.service.trim() : '';
    const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
    const details = typeof body.details === 'string' ? body.details.trim() : '';
    const consent = body.consent === true;

    if (fullName.length < 2 || fullName.length > 120) {
      return jsonResponse({ error: 'Please provide a valid full name.' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
      return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
    }
    if (!ALLOWED_SERVICES.has(service)) {
      return jsonResponse({ error: 'Please select a valid service.' }, 400);
    }
    if (details.length < 10 || details.length > 4000) {
      return jsonResponse({ error: 'Project details must be between 10 and 4000 characters.' }, 400);
    }
    if (!consent) {
      return jsonResponse({ error: 'Consent is required.' }, 400);
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'projects@aaryavartventures.com';
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Aaryavart Enquiry] ${service} — ${fullName}`,
          text: [
            `Name: ${fullName}`,
            `Email: ${email}`,
            phone ? `Phone: ${phone}` : null,
            `Service: ${service}`,
            budget ? `Budget: ${budget}` : null,
            '',
            details,
          ]
            .filter(Boolean)
            .join('\n'),
        }),
      });

      if (!res.ok) {
        return jsonResponse({ error: 'Email delivery failed on server.' }, 502);
      }
      return jsonResponse({ ok: true, message: 'Enquiry delivered.' }, 200);
    }

    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          service,
          budget: budget || undefined,
          details,
          submittedAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        return jsonResponse({ error: 'Webhook delivery failed on server.' }, 502);
      }
      return jsonResponse({ ok: true, message: 'Enquiry delivered.' }, 200);
    }

    return jsonResponse(
      {
        code: 'BACKEND_UNCONFIGURED',
        error: 'Contact delivery is not configured on the server.',
      },
      503
    );
  },
};
