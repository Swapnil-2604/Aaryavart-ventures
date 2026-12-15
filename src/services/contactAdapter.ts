export interface ContactEnquiryPayload {
  fullName: string;
  email: string;
  phone?: string;
  service: string;
  budget?: string;
  details: string;
  consent: boolean;
  website?: string; // Honeypot spam trap
}

export type ContactSubmissionResult =
  | { status: 'sent'; message: string }
  | { status: 'unconfigured'; message: string; mailtoHref: string }
  | { status: 'error'; message: string };

/**
 * Isolated contact submission adapter.
 *
 * Uses `VITE_CONTACT_ENDPOINT` when set, otherwise posts to `/api/contact`
 * (the Vercel serverless function in `api/contact.ts`).
 * If no backend endpoint or server delivery credentials are configured,
 * explicitly returns `unconfigured` with a pre-filled `mailto:` handoff.
 */
export async function submitContactEnquiry(
  payload: ContactEnquiryPayload
): Promise<ContactSubmissionResult> {
  const configuredEndpoint = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim();
  const endpoint = configuredEndpoint || '/api/contact';

  const subject = encodeURIComponent(`[Enquiry] ${payload.service} — ${payload.fullName}`);
  const bodyLines = [
    `Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    payload.phone ? `Phone: ${payload.phone}` : null,
    `Service: ${payload.service}`,
    payload.budget ? `Budget: ${payload.budget}` : null,
    '',
    'Project Details:',
    payload.details,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
  const mailtoHref = `mailto:projects@aaryavartventures.com?subject=${subject}&body=${encodeURIComponent(bodyLines)}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (res.status === 404 || res.status === 405 || res.status === 503) {
      return {
        status: 'unconfigured',
        message:
          'No live form backend is configured yet. Your enquiry has not been discarded—use the direct email handoff below.',
        mailtoHref,
      };
    }

    if (res.status === 429) {
      return {
        status: 'error',
        message: 'Too many enquiries sent recently. Please wait a few minutes or use direct email.',
      };
    }

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        status: 'error',
        message: data.error || `Submission failed (${res.status}). Please retry or send directly via email.`,
      };
    }

    return {
      status: 'sent',
      message: 'Thank you. Your enquiry has been delivered to Aaryavart Ventures.',
    };
  } catch {
    return {
      status: 'unconfigured',
      message:
        'Form backend unreachable in this environment. Your enquiry has not been discarded—use the direct email handoff below.',
      mailtoHref,
    };
  }
}
