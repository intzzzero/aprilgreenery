import type { APIContext } from 'astro';

// Preview builds (NOINDEX) disallow everything; production points crawlers at the sitemap.
export function GET({ site }: APIContext) {
  const body = import.meta.env.NOINDEX
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`;
  return new Response(body);
}
