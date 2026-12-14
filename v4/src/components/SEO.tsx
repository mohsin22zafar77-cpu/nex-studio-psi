import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { insights, projects, services } from '../data/site';

type Meta = { title: string; description: string };

const pageMeta: Record<string, Meta> = {
  '/': { title: 'NEXUS.STUDIO — Ideas into experiences. Built for what’s next.', description: 'NEXUS.STUDIO brings strategy, design and technology together to shape digital products and brands with clarity, character and purpose.' },
  '/work': { title: 'Selected Work — NEXUS.STUDIO', description: 'Explore illustrative digital product, platform and brand experience concepts from NEXUS.STUDIO.' },
  '/services': { title: 'Capabilities — NEXUS.STUDIO', description: 'Digital product design, web development, brand identity, AI automation and growth marketing.' },
  '/about': { title: 'About the Studio — NEXUS.STUDIO', description: 'Learn about the NEXUS.STUDIO approach to strategy, design and technology.' },
  '/contact': { title: 'Start a Conversation — NEXUS.STUDIO', description: 'Tell NEXUS.STUDIO about your digital product, brand or technology challenge.' },
  '/pricing': { title: 'Engagement Models — NEXUS.STUDIO', description: 'Explore flexible ways to work with NEXUS.STUDIO.' },
  '/insights': { title: 'Insights — NEXUS.STUDIO', description: 'Ideas and perspectives on digital products, design and technology.' },
  '/approach': { title: 'Our Approach — NEXUS.STUDIO', description: 'Discover how NEXUS.STUDIO moves from research and direction to thoughtful delivery and continuous improvement.' },
  '/team': { title: 'People & Disciplines — NEXUS.STUDIO', description: 'Meet the disciplines and collaborative model behind NEXUS.STUDIO.' },
  '/careers': { title: 'Careers — NEXUS.STUDIO', description: 'Introduce yourself to NEXUS.STUDIO and explore future collaboration opportunities.' },
  '/industries': { title: 'Industries — NEXUS.STUDIO', description: 'Explore the sectors and challenges where NEXUS.STUDIO brings strategy, design and technology together.' },
  '/process': { title: 'Our Process — NEXUS.STUDIO', description: 'A clear, collaborative process from discovery and definition through delivery and evolution.' },
  '/faq': { title: 'Frequently Asked Questions — NEXUS.STUDIO', description: 'Answers to common questions about working with NEXUS.STUDIO.' },
  '/careers/apply': { title: 'Introduce Yourself — Careers | NEXUS.STUDIO', description: 'Send an expression of interest to NEXUS.STUDIO with a portfolio or profile link.' },
  '/project-inquiry': { title: 'Project Inquiry — NEXUS.STUDIO', description: 'Share your project brief, budget range and timeline with NEXUS.STUDIO.' },
  '/request-proposal': { title: 'Request a Proposal — NEXUS.STUDIO', description: 'Share your project context, scope, budget range and timeline to request a considered proposal from NEXUS.STUDIO.' },
  '/privacy': { title: 'Privacy Policy — NEXUS.STUDIO', description: 'Read how NEXUS.STUDIO handles information submitted through this website.' },
  '/terms': { title: 'Terms of Use — NEXUS.STUDIO', description: 'Website terms of use for NEXUS.STUDIO.' },
  '/case-studies': { title: 'Case Study Concepts — NEXUS.STUDIO', description: 'Illustrative digital product and brand concepts from NEXUS.STUDIO.' },
  '/why-nexus': { title: 'Why NEXUS — NEXUS.STUDIO', description: 'A connected studio approach to strategy, experience design and engineering.' },
  '/technology': { title: 'Technology & Engineering — NEXUS.STUDIO', description: 'Pragmatic engineering, cloud foundations and applied automation.' },
  '/engagement-models': { title: 'Engagement Models — NEXUS.STUDIO', description: 'Focused sprints, product partnerships and embedded specialist capacity.' },
  '/support': { title: 'Client Support — NEXUS.STUDIO', description: 'Ways to get help with project delivery and client workspace access.' },
  '/resources': { title: 'Resources & Checklists — NEXUS.STUDIO', description: 'Downloadable project planning, website launch and product discovery checklists.' },
  '/status': { title: 'Service Status — NEXUS.STUDIO', description: 'Current service status information and monitoring availability.' },
  '/book-a-call': { title: 'Book a Conversation — NEXUS.STUDIO', description: 'Request an introductory conversation about your project.' },
  '/store': { title: 'Digital Store — NEXUS.STUDIO', description: 'Explore digital products and services from NEXUS.STUDIO.' },
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function SEO() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const service = path.startsWith('/services/') ? services.find((item) => item.slug === path.split('/')[2]) : undefined;
    const project = path.startsWith('/case-studies/') ? projects.find((item) => item.id === path.split('/')[2]) : undefined;
    const insight = path.startsWith('/insights/') ? insights.find((item) => item.slug === path.split('/')[2]) : undefined;
    const isPrivate = path.startsWith('/admin') || path.startsWith('/portal') || path.startsWith('/employee') || path.startsWith('/payment');
    const isKnown = !isPrivate && Boolean(pageMeta[path] || service || project || insight || path === '/case-studies');
    const meta: Meta = pageMeta[path] ?? (service
      ? { title: `${service.name} — NEXUS.STUDIO`, description: service.desc }
      : insight
        ? { title: `${insight.title} — NEXUS.STUDIO`, description: insight.summary }
      : project
        ? { title: `${project.name} — Case Study Concept | NEXUS.STUDIO`, description: `${project.desc} Illustrative portfolio concept by NEXUS.STUDIO.` }
        : path === '/case-studies'
          ? pageMeta['/work']
          : { title: 'Page Not Found — NEXUS.STUDIO', description: 'The page you requested could not be found.' });

    const canonicalUrl = new URL(path, window.location.origin).toString();
    const imageUrl = new URL('/og-image.jpg', window.location.origin).toString();
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', isKnown ? 'index,follow' : 'noindex,follow');
    setMeta('property', 'og:site_name', 'NEXUS.STUDIO');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', imageUrl);
    // Structured data (JSON-LD). URLs derive from the serving origin, so no production domain is hard-coded.
    const origin = window.location.origin;
    const graph: Record<string, unknown>[] = [
      { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'NEXUS.STUDIO', url: origin, logo: `${origin}/favicon.svg`, email: 'hello@nexus.studio' },
      { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'NEXUS.STUDIO', url: origin, publisher: { '@id': `${origin}/#organization` } },
    ];
    if (insight) graph.push({ '@type': 'Article', headline: insight.title, description: insight.summary, mainEntityOfPage: canonicalUrl, publisher: { '@id': `${origin}/#organization` } });
    if (service) graph.push({ '@type': 'Service', name: service.name, description: service.desc, provider: { '@id': `${origin}/#organization` } });
    let ld = document.head.querySelector<HTMLScriptElement>('script[data-nexus-jsonld]');
    if (!ld) {
      ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.setAttribute('data-nexus-jsonld', '');
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pathname]);
  return null;
}
