/**
 * Single source of truth for site-wide copy and links.
 */
export const SITE = {
  name: 'SkyMind Solutions',
  shortName: 'SkyMind',
  legalName: 'SkyMind, LLC',
  tagline: 'Your idea, our code.',
  description:
    'SkyMind is a software factory. We design, build and operate SaaS platforms, payment infrastructure and APIs, from first sketch to production.',
  url: 'https://skymind.ltd',
  email: 'contact@skymind.ltd',
} as const;

export const NAV = [
  { label: 'Work', href: '/#work' },
  { label: 'Services', href: '/#services' },
  { label: 'Process', href: '/#process' },
  { label: 'Lab', href: '/#lab' },
] as const;

export const CONTACT_HREF = `mailto:${SITE.email}?subject=${encodeURIComponent('New project for SkyMind')}`;
