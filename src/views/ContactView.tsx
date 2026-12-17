import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config/motion';
import { CONTACT_INFO } from '../data/contact';
import { audioEngine } from '../engine/AudioEngine';
import { submitContactEnquiry, type ContactSubmissionResult } from '../services/contactAdapter';

gsap.registerPlugin(ScrollTrigger);

const SERVICE_OPTIONS = [
  'Digital Marketing',
  'Branding & Creative Campaigns',
  'Website & Web Development',
  'Web Applications',
  'Commercial & Corporate Films',
  'Photography & Video Production',
  'AI Filmmaking',
  'Other',
] as const;

const BUDGET_OPTIONS = [
  'Prefer not to say',
  'Under ₹2L / \$2.5k',
  '₹2L – ₹6L / \$2.5k – \$7.5k',
  '₹6L – ₹15L / \$7.5k – \$18k',
  '₹15L+ / \$18k+',
] as const;

interface FormErrors {
  fullName?: string;
  email?: string;
  service?: string;
  details?: string;
  consent?: string;
}

interface ContactViewProps {
  initialService?: string;
  reducedMotion?: boolean;
}

export const ContactView: React.FC<ContactViewProps> = ({
  initialService = 'Digital Marketing',
  reducedMotion = false,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<string>(initialService);
  const [budget, setBudget] = useState<string>('Prefer not to say');
  const [details, setDetails] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactSubmissionResult | null>(null);

  useEffect(() => {
    setService(initialService);
  }, [initialService]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact-left, .contact-form', {
        y: MOTION.revealDistance,
        opacity: 0,
        duration: MOTION.revealDuration,
        stagger: MOTION.revealStagger,
        ease: MOTION.easeOutQuart,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: MOTION.scrollTriggerStart,
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!service) {
      next.service = 'Please select a service.';
    }
    if (!details.trim() || details.trim().length < 10) {
      next.details = 'Please share a brief overview (at least 10 characters).';
    }
    if (!consent) {
      next.consent = 'Please confirm consent so we can respond to your enquiry.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playClick();
    setResult(null);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const res = await submitContactEnquiry({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      service,
      budget: budget === 'Prefer not to say' ? undefined : budget,
      details: details.trim(),
      consent,
      website,
    });
    setSubmitting(false);
    setResult(res);

    if (res.status === 'sent') {
      setFullName('');
      setEmail('');
      setPhone('');
      setDetails('');
      setConsent(false);
    }
  };

  return (
    <section
      id="section-contact"
      ref={sectionRef}
      className="view-contact"
      aria-label="Contact Aaryavart Ventures"
      data-no-drag="true"
    >
      <div className="contact-panel">
        <div className="contact-left">
          <h2 className="contact-heading">{CONTACT_INFO.heading}</h2>
          <p className="contact-sub">{CONTACT_INFO.subcopy}</p>

          <div className="contact-direct">
            <span className="contact-direct__label">{CONTACT_INFO.eyebrow}</span>
            <a href={`mailto:${CONTACT_INFO.email}`} className="contact-email">
              {CONTACT_INFO.email}
            </a>
            <p className="contact-meta-line">
              <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phoneDisplay}</a> · {CONTACT_INFO.hours}
            </p>
            <p className="contact-address">{CONTACT_INFO.address}</p>
            <p className="contact-note">{CONTACT_INFO.note}</p>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} noValidate aria-label="Project Enquiry Form">
          {/* Honeypot spam trap — hidden from real users */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="cf-website">Website</label>
            <input
              id="cf-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="contact-form__row">
            <div className="form-field">
              <label htmlFor="cf-name">Full name *</label>
              <input
                id="cf-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'err-name' : undefined}
                placeholder="Aarav Mehta"
              />
              {errors.fullName && (
                <span id="err-name" className="form-error" role="alert">
                  {errors.fullName}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="cf-email">Email *</label>
              <input
                id="cf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'err-email' : undefined}
                placeholder="you@company.com"
              />
              {errors.email && (
                <span id="err-email" className="form-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          <div className="contact-form__row">
            <div className="form-field">
              <label htmlFor="cf-phone">Phone (optional)</label>
              <input
                id="cf-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
              />
            </div>

            <div className="form-field">
              <label htmlFor="cf-budget">Project budget (optional)</label>
              <select
                id="cf-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="cf-service">Service required *</label>
            <select
              id="cf-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              aria-invalid={Boolean(errors.service)}
            >
              {SERVICE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="cf-details">Project details *</label>
            <textarea
              id="cf-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              aria-invalid={Boolean(errors.details)}
              aria-describedby={errors.details ? 'err-details' : undefined}
              placeholder="Tell us about your goals, timeline, or production scope..."
            />
            {errors.details && (
              <span id="err-details" className="form-error" role="alert">
                {errors.details}
              </span>
            )}
          </div>

          <div className="form-consent">
            <label className="form-consent__label">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? 'err-consent' : undefined}
              />
              <span>
                I consent to Aaryavart Ventures storing and using these details solely to respond to my enquiry.
              </span>
            </label>
            {errors.consent && (
              <span id="err-consent" className="form-error" role="alert">
                {errors.consent}
              </span>
            )}
          </div>

          <div className="contact-form__actions">
            <button type="submit" className="btn-pill btn-pill--primary" disabled={submitting}>
              <span>{submitting ? 'Sending…' : 'Send enquiry'}</span>
              <span aria-hidden="true">↘</span>
            </button>
          </div>

          {result && (
            <div className={`form-status status-${result.status}`} role="status" aria-live="polite">
              <p>{result.message}</p>
              {result.status === 'unconfigured' && (
                <a href={result.mailtoHref} className="form-status__link">
                  Open pre-filled email in your mail client ↘
                </a>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
