// Audits the built site in dist/ against the release checks. Run after `pnpm build`.
//   - every page has a title, description, canonical, Open Graph and X card tags
//   - every sitemap URL is a page that exists in dist/
//   - no theme sample text, placeholder addresses or form endpoints survive
//   - mailto links appear only for addresses marked verified in src/config.ts
//   - every internal link resolves to a file in dist/
// Exits 1 on any failure.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const errors = [];
const fail = (msg) => errors.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const files = walk(dist);
const pages = files.filter((f) => f.endsWith('.html'));

// Addresses config.ts marks verified, read from source so this script needs no build step.
const config = readFileSync(new URL('../src/config.ts', import.meta.url), 'utf8');
const verified = [...config.matchAll(/email:\s*'([^']+)',\s*verified:\s*true/g)].map((m) => m[1]);

const banned = [
  /vitrine/i,
  /ondelva/i,
  /ada example/i,
  /example\.com/i,
  /formspree/i,
  /catalogue/i,
  /\bewer\b/i,
  /lorem ipsum/i,
];

const resolves = (href) => {
  const path = decodeURI(href.split(/[?#]/)[0]);
  const target = join(dist, path);
  return (
    (existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')))) ||
    existsSync(`${target}.html`)
  );
};

for (const page of pages) {
  const name = relative(dist, page);
  const html = readFileSync(page, 'utf8');
  const is404 = name === '404.html';

  for (const [label, re] of [
    ['<title>', /<title>[^<]+<\/title>/],
    ['description', /<meta name="description" content="[^"]+"/],
    ['og:title', /<meta property="og:title"/],
    ['og:image', /<meta property="og:image" content="https:\/\//],
    ['twitter:card', /<meta name="twitter:card"/],
    ['lang', /<html lang="(en|ko)"/],
    ['h1', /<h1[\s>]/],
  ]) {
    if (!re.test(html)) fail(`${name}: missing ${label}`);
  }
  if (!is404 && !/<link rel="canonical" href="https:\/\/aprilgreenery\.com\//.test(html))
    fail(`${name}: missing canonical on https://aprilgreenery.com`);
  if ((html.match(/<h1[\s>]/g) ?? []).length > 1) fail(`${name}: more than one h1`);

  for (const re of banned) if (re.test(html)) fail(`${name}: theme sample text ${re}`);

  for (const [, email] of html.matchAll(/href="mailto:([^"?]+)/g))
    if (!verified.includes(email)) fail(`${name}: unverified address ${email} is linked`);

  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g))
    if (!href.startsWith('//') && !resolves(href)) fail(`${name}: broken internal link ${href}`);

  for (const [, srcset] of html.matchAll(/srcset="([^"]+)"/g))
    for (const part of srcset.split(','))
      if (!resolves(part.trim().split(/\s+/)[0])) fail(`${name}: broken srcset ${part.trim()}`);
}

// Sitemap: every URL is canonical, on the official origin, and backed by a page.
const sitemaps = files.filter((f) => /sitemap-\d+\.xml$/.test(f));
if (!sitemaps.length) fail('no sitemap-N.xml in dist/');
for (const file of sitemaps) {
  for (const [, loc] of readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc);
    if (url.origin !== 'https://aprilgreenery.com') fail(`sitemap: off-origin URL ${loc}`);
    if (!resolves(url.pathname)) fail(`sitemap: ${loc} has no page in dist/`);
  }
}

const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (
  !robots.includes('Sitemap: https://aprilgreenery.com/sitemap-index.xml') &&
  !/Disallow: \//.test(robots)
)
  fail('robots.txt: neither points at the sitemap nor disallows a preview');

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${pages.length} pages, ${sitemaps.length} sitemap file(s): all checks passed`);
