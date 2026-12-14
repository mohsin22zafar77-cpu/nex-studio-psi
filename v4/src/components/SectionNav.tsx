import { useEffect, useState } from 'react';

type Item = { id: string; label: string };

/** Sticky in-page navigation. Highlights the section currently in view and respects reduced motion. */
export function SectionNav({ items, label = 'On this page' }: { items: Item[]; label?: string }) {
  const [active, setActive] = useState(items[0]?.id ?? '');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-35% 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActive(id);
  };

  return (
    <nav className="section-nav" aria-label={label}>
      <div className="container section-nav-inner">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} onClick={go(i.id)} className={active === i.id ? 'active' : ''} aria-current={active === i.id ? 'true' : undefined}>{i.label}</a>
        ))}
      </div>
    </nav>
  );
}
