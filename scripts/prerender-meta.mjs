/**
 * Post-build static route copies.
 *
 * The site is a client-routed multi-page app (History API, no
 * router dependency). For every route this writes
 * dist/<route>/index.html — a copy of dist/index.html with that
 * page's <title>, description, canonical and OG/Twitter tags
 * injected — so deep links serve 200 with correct meta on any
 * static host, and crawlers/social scrapers see per-page tags
 * without running JS. Also writes dist/404.html (noindex).
 *
 * Keep ROUTES in sync with ROUTE_META in src/main.tsx.
 * Run automatically as part of `npm run build`.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://prkvisuals.com';
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const ROUTES = [
  {
    path: '/weddings',
    title: 'Weddings | PRK Visuals',
    description: 'Watch selected films by PRK Visuals — wedding teaser, wedding highlights, 1st birthday teaser and half saree highlights. Then check your date.',
    image: '/media/film-two.webp',
  },
  {
    path: '/weddings/karishma-ali-baig',
    title: 'Karishma & Ali Baig — Wedding Teaser | PRK Visuals',
    description: 'A Beautiful Beginning — watch Karishma & Ali Baig’s wedding teaser by PRK Visuals, then check your date.',
    image: '/media/film-one.webp',
  },
  {
    path: '/weddings/rajashekar-yuvasri',
    title: 'Rajashekar & Yuvasri — Wedding Highlights | PRK Visuals',
    description: 'The wedding day, in highlights — watch Rajashekar & Yuvasri’s wedding film by PRK Visuals, then check your date.',
    image: '/media/film-two.webp',
  },
  {
    path: '/weddings/dharwik-chowdary-turns-one',
    title: 'Dharwik Chowdary Turns ONE! — 1st Birthday Teaser | PRK Visuals',
    description: 'Watch Dharwik Chowdary Turns ONE! 1st Birthday Teaser by PRK Visuals, then check your date.',
    image: '/media/film-three.webp',
  },
  {
    path: '/weddings/baby-samhita-half-saree',
    title: 'Baby Samhita — Half Saree Function Highlights | PRK Visuals',
    description: 'Watch Baby Samhita Half Saree Function Highlights by PRK Visuals, then check your date.',
    image: '/media/film-four.webp',
  },
  {
    path: '/gallery',
    title: 'Gallery — Real Frames | PRK Visuals',
    description: 'Real frames by PRK Visuals — wedding portraits, rituals, family and the small moments between the big ones. Tap any photograph to enlarge.',
    image: '/media/gallery/prk-04.webp',
  },
  {
    path: '/services',
    title: 'Services — Wedding Films & Photography | PRK Visuals',
    description: 'Wedding films, wedding photography, teasers and highlights by PRK Visuals. Tell us which moments you want covered and check your date.',
    image: '/media/hero.webp',
    preloadHero: true,
  },
  {
    path: '/about',
    title: 'About | PRK Visuals — Wedding Films & Photography',
    description: 'PRK Visuals is a wedding film and photography studio drawn to the moments you can’t stage. Our approach, and how booking works.',
    image: '/media/film-one.webp',
    preloadHero: true,
  },
  {
    path: '/faq',
    title: 'Questions & Answers | PRK Visuals',
    description: 'How to check your date, what to share in an enquiry, and how to reach PRK Visuals — questions, answered.',
    image: '/media/hero.webp',
  },
  {
    path: '/contact',
    title: 'Check Your Date — Enquiry | PRK Visuals',
    description: 'Tell PRK Visuals your wedding date, city and the functions you’re planning. Send the enquiry on WhatsApp, by email, or call +91 91105 90830.',
    image: '/media/hero.webp',
  },
];

const NOT_FOUND = {
  path: '/404',
  title: 'Page Not Found | PRK Visuals',
  description: 'This page isn’t in the issue. Browse the weddings, services and enquiry pages of PRK Visuals — wedding films & photography.',
  image: '/media/hero.webp',
  noindex: true,
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function setAttr(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`prerender-meta: pattern not found: ${pattern}`);
  return html.replace(pattern, (_m, pre, post) => `${pre}${esc(value)}${post}`);
}

function render(template, route) {
  const canonical = SITE + route.path;
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`);
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, route.description);
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, canonical);
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, route.title);
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, route.description);
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, canonical);
  html = setAttr(html, /(<meta property="og:image" content=")[^"]*(")/, SITE + route.image);
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, route.title);
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, route.description);
  html = setAttr(html, /(<meta name="twitter:image" content=")[^"]*(")/, SITE + route.image);
  if (route.noindex) {
    html = setAttr(html, /(<meta name="robots" content=")[^"]*(")/, 'noindex, follow');
  }
  if (!route.preloadHero) {
    /* Hero preload only helps pages that show the cover plate. */
    html = html.replace(/<link rel="preload" as="image" href="\/media\/hero[^>]*>\n?/g, '');
  }
  return html;
}

const template = await readFile(join(dist, 'index.html'), 'utf8');

for (const route of ROUTES) {
  const dir = join(dist, route.path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), render(template, route));
  console.log(`prerender-meta: ${route.path} -> dist${route.path}/index.html`);
}

await writeFile(join(dist, '404.html'), render(template, NOT_FOUND));
console.log('prerender-meta: /404 -> dist/404.html');
