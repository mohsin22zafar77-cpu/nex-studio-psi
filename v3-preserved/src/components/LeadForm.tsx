import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, LoaderCircle } from 'lucide-react';
import { submitLead } from '../lib/leads';
import type { LeadInput } from '../lib/leads';
import { useToast } from './Toast';

type Props = { source?: LeadInput['source']; compact?: boolean };

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function LeadForm({ source = 'contact', compact = false }: Props) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const submitting = useRef(false);
  const careers = source === 'careers';
  const full = !compact && !careers;

  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return; // duplicate-submission guard
    setStatus(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    // Honeypot: bots fill hidden fields; silently drop those submissions.
    if (String(data.get('website') || '').trim()) { form.reset(); return; }

    const text = (key: string) => String(data.get(key) || '');
    const payload: LeadInput = {
      name: text('name'),
      email: text('email').trim().toLowerCase(),
      company: text('company'),
      service: text('service'),
      budget: text('budget'),
      timeline: text('timeline'),
      link: text('link'),
      message: text('message'),
      source,
    };

    if (payload.name.trim().length < 2 || !EMAIL_RE.test(payload.email) || payload.message.trim().length < 10) {
      setStatus({ kind: 'error', text: 'Please enter a valid name, email and a message of at least 10 characters.' });
      return;
    }

    submitting.current = true;
    setBusy(true);
    try {
      await submitLead(payload);
      form.reset();
      toast.push(careers ? 'Introduction sent. Thank you.' : 'Enquiry sent. We will be in touch.', 'success');
      setStatus({ kind: 'success', text: careers ? 'Thanks — your introduction has been received. We will be in touch if there is a fit.' : 'Thanks — your enquiry has been received. Our team will be in touch.' });
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form className={`lead-form ${compact ? 'compact' : ''}`} onSubmit={handle} aria-busy={busy} noValidate={false}>
      <div className="form-grid">
        <label>Your name<input name="name" required minLength={2} maxLength={100} placeholder="Alex Morgan" autoComplete="name" /></label>
        <label>{careers ? 'Email' : 'Work email'}<input name="email" type="email" required maxLength={254} placeholder="alex@company.com" autoComplete="email" /></label>
        {!careers && <label>Company<input name="company" maxLength={120} placeholder="Company name" autoComplete="organization" /></label>}
        {careers ? (
          <label>Area of interest
            <select name="service" defaultValue="">
              <option value="">Select an area</option>
              <option>Product &amp; experience design</option>
              <option>Frontend engineering</option>
              <option>Strategy &amp; content</option>
              <option>Something else</option>
            </select>
          </label>
        ) : (
          <label>What do you need?
            <select name="service" defaultValue="">
              <option value="">Select a service</option>
              <option>Product design</option>
              <option>Web development</option>
              <option>Brand identity</option>
              <option>AI &amp; automation</option>
              <option>Growth marketing</option>
              <option>Not sure yet</option>
            </select>
          </label>
        )}
        {careers && <label>Portfolio or profile link<input name="link" type="url" maxLength={300} placeholder="https://" autoComplete="url" /></label>}
        {full && <>
          <label>Estimated budget
            <select name="budget" defaultValue="">
              <option value="">Choose a range</option>
              <option>Under $10k</option><option>$10k–$25k</option><option>$25k–$50k</option><option>$50k–$100k</option><option>$100k+</option>
            </select>
          </label>
          <label>Ideal timeline
            <select name="timeline" defaultValue="">
              <option value="">Choose a timeline</option>
              <option>As soon as possible</option><option>Within 1–2 months</option><option>Within 3–6 months</option><option>Just exploring</option>
            </select>
          </label>
        </>}
      </div>
      <label className="form-trap" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label>{careers ? 'Tell us what you bring' : 'Tell us about your project'}
        <textarea name="message" required minLength={10} maxLength={5000} rows={compact ? 3 : 5} placeholder={careers ? 'A little about your work, how you collaborate and what you would like to explore…' : 'A little context about your goals, challenges and what success looks like…'} />
      </label>
      <div className="form-submit">
        <button className="button" type="submit" disabled={busy}>
          {busy ? <><LoaderCircle className="spin" size={17} /> Sending…</> : <>{careers ? 'Send introduction' : 'Send enquiry'} <ArrowUpRight size={17} /></>}
        </button>
        <span>We’ll only use your details to respond to this {careers ? 'introduction' : 'enquiry'}.</span>
      </div>
      {status && (
        <p className={`form-status ${status.kind}`} role={status.kind === 'error' ? 'alert' : 'status'} aria-live={status.kind === 'error' ? 'assertive' : 'polite'}>
          {status.kind === 'success' && <CheckCircle2 size={17} />}{status.text}
        </p>
      )}
    </form>
  );
}
