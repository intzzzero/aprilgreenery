// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { tableScroll } from './src/lib/table-scroll.ts';

// The canonical origin. SITE_URL overrides it for preview builds only.
const SITE = 'https://aprilgreenery.com';

// Preview builds (anything but production) are kept out of search indexes.
// Cloudflare Pages sets CF_PAGES_BRANCH; NOINDEX=1 forces it anywhere else.
const noindex =
  process.env.NOINDEX === '1' ||
  (process.env.CF_PAGES_BRANCH !== undefined && process.env.CF_PAGES_BRANCH !== 'main');

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL ?? SITE,
  trailingSlash: 'ignore',
  markdown: { processor: satteri({ hastPlugins: [tableScroll] }) },
  integrations: [mdx(), sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  vite: {
    plugins: [tailwindcss()],
    define: { 'import.meta.env.NOINDEX': JSON.stringify(noindex) },
    build: {
      // Keep light-dark() native; older browsers fall back to the @supports block in tokens.css.
      cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    },
  },
  // Pretendard covers Latin and Hangul in one family (OFL-1.1). Fontsource ships its
  // Latin subset, which is all the English site needs; Korean pages fall back to the
  // system Hangul faces named below until a Hangul subset is self-hosted.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Pretendard',
      cssVariable: '--font-sans',
      weights: [400, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Apple SD Gothic Neo', 'Noto Sans KR', 'system-ui', 'sans-serif'],
    },
  ],
});
