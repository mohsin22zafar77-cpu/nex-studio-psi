import { Component, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Sparkles, X } from 'lucide-react';

/* ---------- Announcement bar (dismissible UI state) ---------- */
export function AnnouncementBar() {
  const [open, setOpen] = useState(() => { try { return sessionStorage.getItem('nx-announce') !== '1'; } catch { return true; } });
  if (!open) return null;
  const close = () => { setOpen(false); try { sessionStorage.setItem('nx-announce', '1'); } catch { /* storage unavailable */ } };
  return (
    <div className="announce" role="region" aria-label="Announcement">
      <Sparkles size={14} aria-hidden="true" />
      <span>New: get an indicative project range with the planner.</span>
      <Link to="/project-inquiry">Start a brief <ArrowRight size={13} /></Link>
      <button type="button" aria-label="Dismiss announcement" onClick={close}><X size={14} /></button>
    </div>
  );
}

/* ---------- Back to top (scroll-driven state) ---------- */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 700);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const go = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <button type="button" className={`to-top ${show ? 'show' : ''}`} onClick={go} aria-label="Back to top" tabIndex={show ? 0 : -1}><ArrowUp size={18} /></button>;
}

/* ---------- Error boundary (error UI state) ---------- */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('Render error:', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="container state-box" role="alert">
        <h1>Something went wrong.</h1>
        <p>This page failed to load. Please refresh, or head back to the homepage.</p>
        <div className="state-actions"><button type="button" className="button" onClick={() => window.location.reload()}>Refresh page</button><a className="text-link" href="/">Go to homepage</a></div>
      </section>
    );
  }
}

/* ---------- Empty state ---------- */
export function EmptyState({ title, text, onReset }: { title: string; text: string; onReset: () => void }) {
  return (
    <div className="empty-state" role="status">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true"><rect x="14" y="18" width="92" height="60" rx="12" stroke="#6d4aff" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="4 5" /><circle cx="60" cy="48" r="13" stroke="#6d4aff" strokeOpacity=".6" strokeWidth="1.5" /><path d="m70 58 10 10" stroke="#6d4aff" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" /></svg>
      <h3>{title}</h3><p>{text}</p>
      <button type="button" className="chip" onClick={onReset}>Clear filters</button>
    </div>
  );
}

/* ---------- Filter chips ---------- */
export function FilterChips({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => <button key={o} type="button" className={`chip ${value === o ? 'on' : ''}`} aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

/* ---------- Product showcase: tabbed interface with realistic UI states ---------- */
const TABS = ['Discover', 'Define', 'Create', 'Evolve'] as const;
export function ProductShowcase() {
  const [tab, setTab] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (tab + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    setTab(n); refs.current[n]?.focus();
  };
  return (
    <section className="section container showcase" aria-labelledby="showcase-h">
      <div className="section-heading"><div><p className="eyebrow"><i /> INSIDE AN ENGAGEMENT</p><h2 id="showcase-h">One workspace.<br /><em>Every stage in view.</em></h2></div><p>An illustrative look at the artefacts that move a project from first question to launch. Interface and sample data shown are conceptual.</p></div>
      <div className="show-tabs" role="tablist" aria-label="Engagement stages" onKeyDown={onKey}>
        {TABS.map((t, i) => <button key={t} ref={(el) => { refs.current[i] = el; }} role="tab" id={`tab-${i}`} aria-selected={tab === i} aria-controls={`panel-${i}`} tabIndex={tab === i ? 0 : -1} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}><b>0{i + 1}</b>{t}</button>)}
      </div>
      <div className="window" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <div className="window-bar"><i /><i /><i /><span>nexus.studio / {TABS[tab].toLowerCase()}</span><em>Sample data</em></div>
        <div className="window-body">
          <aside className="window-side" aria-hidden="true">{['Overview', 'Research', 'Scope', 'Design', 'Build', 'Release'].map((s, i) => <span key={s} className={i === tab + 1 ? 'on' : ''}>{s}</span>)}</aside>
          <div className="window-main">
            {tab === 0 && <><h3>Research board</h3><div className="grid-3">{['Audience needs', 'Market signals', 'Constraints'].map((t, i) => <div className="mini-card" key={t}><small>NOTE 0{i + 1}</small><b>{t}</b><span className="sk w80" /><span className="sk w60" /></div>)}</div><div className="row-list">{['Stakeholder interviews', 'Competitive review', 'Content audit'].map((t, i) => <div key={t}><span className={`badge ${i === 2 ? 'warn' : 'ok'}`}>{i === 2 ? 'In progress' : 'Complete'}</span>{t}</div>)}</div></>}
            {tab === 1 && <><h3>Goals &amp; scope</h3><div className="progress" aria-hidden="true"><span style={{ width: '64%' }} /></div><ul className="check-list">{[['Success criteria agreed', true], ['Scope and priorities mapped', true], ['Risks and dependencies logged', true], ['Timeline confirmed', false], ['Budget range aligned', false]].map(([t, d]) => <li key={String(t)} className={d ? 'done' : ''}><span>{d ? <Check size={12} /> : null}</span>{t}</li>)}</ul></>}
            {tab === 2 && <><h3>Design system</h3><div className="swatches" aria-hidden="true">{['#14122b', '#6d4aff', '#9b6bff', '#ece8ff', '#ffeadf'].map((c) => <span key={c} style={{ background: c }} />)}</div><div className="state-demo"><span>Component states</span><div><button type="button" className="demo-btn" tabIndex={-1}>Default</button><button type="button" className="demo-btn hover" tabIndex={-1}>Hover</button><button type="button" className="demo-btn focus" tabIndex={-1}>Focus</button><button type="button" className="demo-btn" disabled tabIndex={-1}>Disabled</button><button type="button" className="demo-btn loading" tabIndex={-1}><i />Loading</button></div></div><div className="type-scale" aria-hidden="true"><b>Aa</b><span>Display / Heading / Body / Caption</span></div></>}
            {tab === 3 && <><h3>Release overview</h3><svg viewBox="0 0 400 130" className="chart" role="img" aria-label="Illustrative line chart with sample data"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6d4aff" stopOpacity=".25" /><stop offset="1" stopColor="#6d4aff" stopOpacity="0" /></linearGradient></defs><path d="M0 100 C50 95 70 70 120 78 S200 40 250 50 340 20 400 14 V130 H0Z" fill="url(#g)" /><path d="M0 100 C50 95 70 70 120 78 S200 40 250 50 340 20 400 14" fill="none" stroke="#6d4aff" strokeWidth="2.5" strokeLinecap="round" /></svg><div className="row-list">{[['Release 1.0', 'Live', 'ok'], ['Accessibility review', 'In review', 'warn'], ['Feedback round', 'Scheduled', 'idle']].map(([t, s, k]) => <div key={t}><span className={`badge ${k}`}>{s}</span>{t}</div>)}</div></>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Bento: capabilities with SVG art ---------- */
export function Bento() {
  const stroke = { stroke: '#6d4aff', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' as const };
  const cards: { cls: string; t: string; d: string; art: ReactNode }[] = [
    { cls: 'b-wide', t: 'A system, not a screenshot', d: 'Tokens, components and documented states so every screen stays consistent as the product grows.', art: <svg viewBox="0 0 220 80" aria-hidden="true"><rect x="6" y="6" width="60" height="30" rx="8" {...stroke} /><rect x="76" y="6" width="60" height="30" rx="8" {...stroke} strokeOpacity=".5" /><rect x="146" y="6" width="68" height="30" rx="8" {...stroke} strokeOpacity=".3" /><rect x="6" y="46" width="130" height="28" rx="8" {...stroke} strokeOpacity=".5" /><circle cx="180" cy="60" r="14" {...stroke} /></svg> },
    { cls: '', t: 'Fast by default', d: 'Lean builds, considered assets and measured performance budgets.', art: <svg viewBox="0 0 120 80" aria-hidden="true"><path d="M20 66a40 40 0 1 1 80 0" {...stroke} strokeOpacity=".25" /><path d="M20 66a40 40 0 0 1 56-37" {...stroke} /><path d="M60 66 78 40" {...stroke} /></svg> },
    { cls: '', t: 'Accessible from day one', d: 'Semantic structure, visible focus, keyboard paths and reduced-motion care.', art: <svg viewBox="0 0 120 80" aria-hidden="true"><rect x="22" y="22" width="76" height="38" rx="10" {...stroke} strokeDasharray="4 5" /><rect x="34" y="32" width="52" height="18" rx="6" {...stroke} /></svg> },
    { cls: '', t: 'AI where it helps', d: 'Automation with clear boundaries and a human in the loop, not novelty for its own sake.', art: <svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="14" r="9" {...stroke} /><circle cx="22" cy="50" r="9" {...stroke} strokeOpacity=".6" /><circle cx="98" cy="50" r="9" {...stroke} strokeOpacity=".6" /><circle cx="60" cy="86" r="9" {...stroke} /><path d="M54 21 28 43M66 21l26 22M28 57l26 22M92 57 66 79" {...stroke} strokeOpacity=".5" /></svg> },
    { cls: '', t: 'Motion with restraint', d: 'Subtle, purposeful transitions that guide attention and respect user settings.', art: <svg viewBox="0 0 120 80" aria-hidden="true"><path d="M12 68C44 68 40 12 108 12" {...stroke} /><circle cx="12" cy="68" r="4" fill="#6d4aff" /><circle cx="108" cy="12" r="4" fill="#6d4aff" /></svg> },
    { cls: 'b-wide', t: 'A clean handoff', d: 'Readable code, clear documentation and a team that can confidently carry the work forward.', art: <svg viewBox="0 0 220 80" aria-hidden="true"><path d="m40 24-20 16 20 16M180 24l20 16-20 16" {...stroke} /><path d="m120 14-20 52" {...stroke} strokeOpacity=".6" /></svg> },
  ];
  return (
    <section className="section container" aria-labelledby="bento-h">
      <div className="section-heading"><div><p className="eyebrow"><i /> HOW WE WORK</p><h2 id="bento-h">Craft you can feel.<br /><em>Quality you can verify.</em></h2></div><p>The standards behind every engagement, from first concept to final release.</p></div>
      <div className="bento">{cards.map((c) => <article key={c.t} className={`bento-card ${c.cls}`}><div className="bento-art">{c.art}</div><h3>{c.t}</h3><p>{c.d}</p></article>)}</div>
    </section>
  );
}

/* ---------- Engagement models ---------- */
export function Engagements() {
  const plans = [
    { n: 'Focused sprint', b: 'Solve one important challenge', f: ['A tightly defined outcome', 'Short, collaborative cycle', 'Clear recommendations and next steps'] },
    { n: 'Product partnership', b: 'Build and evolve a digital product', f: ['Strategy, design and engineering together', 'Regular reviews and shared priorities', 'Room to learn and adapt'], hl: true },
    { n: 'Embedded team', b: 'Extend your team with specialists', f: ['Works inside your tools and rituals', 'Flexible capacity as needs change', 'Knowledge shared, not locked in'] },
  ];
  return (
    <section className="section container" aria-labelledby="eng-h">
      <div className="section-heading"><div><p className="eyebrow"><i /> ENGAGEMENT MODELS</p><h2 id="eng-h">Shaped around<br /><em>your outcome.</em></h2></div><Link className="text-link" to="/pricing">Compare engagements <ArrowRight size={16} /></Link></div>
      <div className="plans">{plans.map((p) => <article key={p.n} className={`plan ${p.hl ? 'hl' : ''}`}>{p.hl && <span className="plan-tag">Ongoing</span>}<h3>{p.n}</h3><p className="plan-best">{p.b}</p><ul>{p.f.map((x) => <li key={x}><Check size={15} aria-hidden="true" />{x}</li>)}</ul><Link className={p.hl ? 'button' : 'plan-link'} to="/project-inquiry">Discuss this model <ArrowUpRight size={15} /></Link></article>)}</div>
      <p className="muted small-note">Pricing is scoped to each project and confirmed together after discovery.</p>
    </section>
  );
}

/* ---------- FAQ teaser ---------- */
export function FaqTeaser() {
  const qa = [
    ['How soon can we start?', 'Timing depends on team availability and project scope. Share a brief and we will confirm a realistic start.'],
    ['Do you work internationally?', 'Yes. We collaborate with teams across time zones.'],
    ['Can you work with an existing team?', 'Absolutely. We can lead the work or integrate with your people.'],
    ['How do I get a ballpark?', 'Use the project planner for an indicative range. Final scope and pricing are confirmed together.'],
  ];
  return (
    <section className="section container faq-teaser" aria-labelledby="faq-h">
      <div><p className="eyebrow"><i /> GOOD TO KNOW</p><h2 id="faq-h">Questions,<br /><em>answered.</em></h2><Link className="text-link" to="/faq">See all FAQs <ArrowRight size={16} /></Link></div>
      <div className="acc">{qa.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>
  );
}
