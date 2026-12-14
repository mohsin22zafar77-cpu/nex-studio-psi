import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react';
import { submitLead } from '../lib/leads';

const options = [
  { id: 'product', label: 'Product design', price: 12000 },
  { id: 'web', label: 'Web development', price: 18000 },
  { id: 'brand', label: 'Brand identity', price: 8000 },
  { id: 'ai', label: 'AI & automation', price: 16000 },
  { id: 'growth', label: 'Growth marketing', price: 9000 },
];
const complexity = [
  { label: 'MVP / early stage', multiplier: 1 },
  { label: 'Growth business', multiplier: 1.25 },
  { label: 'Enterprise scale', multiplier: 1.55 },
];
const timelines = [
  { label: 'Flexible', multiplier: 1 },
  { label: 'Standard', multiplier: 1.08 },
  { label: 'Accelerated', multiplier: 1.22 },
];
const money = (value: number) => '$' + Math.round(value / 1000).toLocaleString() + 'k';

export function Estimator() {
  const [selected, setSelected] = useState<string[]>(['product', 'web']);
  const [level, setLevel] = useState(1);
  const [pace, setPace] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const submitting = useRef(false);
  const estimate = useMemo(() => {
    const base = options.filter(x => selected.includes(x.id)).reduce((sum, x) => sum + x.price, 0) || 6000;
    const total = base * complexity[level].multiplier * timelines[pace].multiplier;
    return { low: total * .9, high: total * 1.12 };
  }, [selected, level, pace]);

  async function sendRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (String(formData.get('website') || '').trim()) return;
    setNotice(''); submitting.current = true; setBusy(true);
    try {
      await submitLead({ name, email, service: options.filter(x => selected.includes(x.id)).map(x => x.label).join(', ') || 'Discovery sprint', budget: `${money(estimate.low)} – ${money(estimate.high)}`, timeline: timelines[pace].label, message: message.trim() || `Please contact me about this estimated project scope: ${money(estimate.low)} – ${money(estimate.high)}.`, source: 'proposal' });
      setNotice('success'); setName(''); setEmail(''); setMessage('');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not send your request. Please try again.'); }
    finally { submitting.current = false; setBusy(false); }
  }

  return <section className="section container estimator-section" id="estimate">
    <div className="section-heading"><div><p className="eyebrow"><i/> PROJECT PLANNER</p><h2>A useful first<br/><em>ballpark.</em></h2></div><p>Shape a starting scope in a few clicks. This is an indicative range, not a fixed quote — we’ll confirm the details together.</p></div>
    <div className="estimator glass-panel">
      <div className="estimator-controls">
        <div><p className="eyebrow">01 / CHOOSE CAPABILITIES</p><div className="est-options">{options.map(item => <button type="button" key={item.id} className={`est-option ${selected.includes(item.id) ? 'selected' : ''}`} onClick={() => setSelected(current => current.includes(item.id) ? current.filter(x => x !== item.id) : [...current, item.id])} aria-pressed={selected.includes(item.id)}>{selected.includes(item.id) && <Check size={14}/>} {item.label}</button>)}</div></div>
        <div><p className="eyebrow">02 / PROJECT COMPLEXITY</p><div className="est-segments">{complexity.map((item, index) => <button type="button" key={item.label} className={level === index ? 'selected' : ''} onClick={() => setLevel(index)} aria-pressed={level === index}>{item.label}</button>)}</div></div>
        <div><p className="eyebrow">03 / DELIVERY PACE</p><div className="est-segments">{timelines.map((item, index) => <button type="button" key={item.label} className={pace === index ? 'selected' : ''} onClick={() => setPace(index)} aria-pressed={pace === index}>{item.label}</button>)}</div></div>
      </div>
      <aside className="estimate-result"><p className="eyebrow">YOUR INDICATIVE RANGE</p><strong>{money(estimate.low)} – {money(estimate.high)}</strong><span>USD · Final scope confirmed after discovery</span><div className="estimate-divider"/><form onSubmit={sendRequest} className="estimate-form" aria-busy={busy}><label>Your name<input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></label><label>Email address<input required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com"/></label><label className="form-trap" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label><label>Anything else? <textarea rows={3} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} placeholder="A little context (optional)"/></label><button className="button" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={16}/> Sending…</> : <>Send project brief <ArrowUpRight size={16}/></>}</button>{notice && <p className={`form-status ${notice === 'success' ? 'success' : 'error'}`} role={notice === 'success' ? 'status' : 'alert'} aria-live={notice === 'success' ? 'polite' : 'assertive'}>{notice === 'success' ? 'Your project brief has been sent successfully.' : notice}</p>}</form></aside>
    </div>
  </section>;
}
