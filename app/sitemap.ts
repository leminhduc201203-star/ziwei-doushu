import type { MetadataRoute } from 'next';
import { STARS } from '@/lib/reading/guide';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-23');
  const paths = ['', '/chart', '/knowledge', '/heming', '/terms', '/privacy', ...STARS.map(s => `/knowledge/${s.slug}`)];
  return paths.map(p => ({ url: SITE_URL + p, lastModified }));
}
