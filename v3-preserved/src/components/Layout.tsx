import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { navGroups } from '../data/site';
import { AnnouncementBar, BackToTop, ErrorBoundary } from './Sections';
import { Logo, WhatsAppFab, WhatsAppIcon, waLink, WA_DISPLAY } from './Brand';
import { SEO } from './SEO';
export function Layout(){
 const [open,setOpen]=useState(false);
 const [activeGroup,setActiveGroup]=useState<string|null>(null);
 const navRef = useRef<HTMLElement>(null);
 const { pathname } = useLocation();
 useEffect(()=>{const b=document.getElementById('scroll-bar');const f=()=>{const h=document.documentElement.scrollHeight-innerHeight;if(b)b.style.width=(h>0?scrollY/h*100:0)+'%'};addEventListener('scroll',f,{passive:true});return()=>removeEventListener('scroll',f)},[]);
 useEffect(() => {
  const onPointerDown = (event: PointerEvent) => { if (navRef.current && !navRef.current.contains(event.target as Node)) setActiveGroup(null); };
  document.addEventListener('pointerdown', onPointerDown);
  return () => document.removeEventListener('pointerdown', onPointerDown);
 }, []);
 useEffect(() => {
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); setActiveGroup(null); } };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
 }, []);
 useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setActiveGroup(null); } }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, []);
  useEffect(() => { setOpen(false); setActiveGroup(null); if (!window.location.hash) window.scrollTo(0, 0); }, [pathname]);
 useEffect(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const sel = '.section-heading,.service-card,.project-card,.process-item,.stats-bar>div,.generic-list>div,.faq-list details,.maker-media,.maker-copy,.skill-card,.ready-card,.tl-item,.glass-panel,.cta-band,.price-card,.insight-card,.lead-form,.case-copy>*,.feature-row>div,.marquee,.statement-section .container>*';
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll<HTMLElement>(sel).forEach(el => {
   const idx = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
   el.style.setProperty('--d', Math.min(idx, 5) * 70 + 'ms');
   el.classList.add('reveal');
   io.observe(el);
  });
  return () => io.disconnect();
 }, [pathname]);
 useEffect(() => {
  const move = (e: PointerEvent) => {
   const c = (e.target as HTMLElement).closest?.('.service-card,.price-card,.insight-card,.process-item,.skill-card,.ready-card') as HTMLElement | null;
   if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }
  };
  document.addEventListener('pointermove', move);
  return () => document.removeEventListener('pointermove', move);
 }, []);
 return <><a className="skip-link" href="#main-content">Skip to content</a><SEO/><AnnouncementBar/><div id="scroll-bar"/><header className="site-header"><div className="container nav-wrap"><Link to="/" className="brand" onClick={()=>setOpen(false)}><Logo/><span className="brand-text">NEXUS<span className="brand-dot">.</span>STUDIO</span></Link><nav className="desktop-nav" ref={navRef} aria-label="Main navigation">{navGroups.map(g=><div className={`nav-group ${activeGroup===g.label?'is-open':''} ${g.links.some(l=>l.path==='/'?pathname==='/':(pathname===l.path||pathname.startsWith(l.path+'/')))?'is-current':''}`} key={g.label}><button type="button" className="nav-trigger" aria-haspopup="true" aria-expanded={activeGroup===g.label} aria-controls={`nav-menu-${g.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} onClick={()=>setActiveGroup(activeGroup===g.label?null:g.label)}>{g.label}</button><div className="nav-dropdown" id={`nav-menu-${g.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} hidden={activeGroup!==g.label}>{g.links.map(l=><NavLink key={l.path} to={l.path} end>{l.title}</NavLink>)}</div></div>)}</nav><Link className="button button-small nav-cta" to="/contact">Let's talk <ArrowUpRight size={15}/></Link><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-controls="mobile-navigation" aria-expanded={open}>{open?<X/>:<Menu/>}</button></div>{open&&<div className="mobile-nav" id="mobile-navigation">{navGroups.map(g=><section key={g.label}><b>{g.label}</b>{g.links.map(l=><NavLink onClick={()=>setOpen(false)} key={l.path} to={l.path}>{l.title}</NavLink>)}</section>)}<Link className="button" to="/contact" onClick={()=>setOpen(false)}>Start a project <ArrowUpRight size={16}/></Link></div>}</header><main id="main-content" tabIndex={-1}><ErrorBoundary><Outlet/></ErrorBoundary><WhatsAppFab/></main><BackToTop/><footer className="footer"><div className="container"><div className="footer-top"><div><Link to="/" className="brand"><Logo/><span className="brand-text">NEXUS<span className="brand-dot">.</span>STUDIO</span></Link><h2>Make your next<br/><em>move matter.</em></h2></div><div className="footer-links"><div><b>Explore</b><Link to="/work">Work</Link><Link to="/services">Services</Link><Link to="/about">About</Link><Link to="/insights">Insights</Link><Link to="/process">Process</Link><Link to="/pricing">Pricing</Link></div><div><b>Connect</b><Link to="/contact">Contact</Link><Link to="/project-inquiry">Project inquiry</Link><Link to="/careers">Careers</Link><Link to="/faq">FAQs</Link><a href="mailto:hello@nexus.studio">Email us</a><a href={waLink()} target="_blank" rel="noopener noreferrer" className="footer-wa"><WhatsAppIcon size={15}/> WhatsApp {WA_DISPLAY}</a></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} NEXUS.STUDIO. All rights reserved.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div><span>Independent by design. Connected by ambition.</span></div></div></footer></>;
}
