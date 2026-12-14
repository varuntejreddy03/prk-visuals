# PRK Visuals
An editorial wedding portfolio and enquiry website based on the brand assets provided for the project.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Node.js 22.12 or newer is required. The production output is in `dist/` and can be uploaded to static hosting. This project does not need a server, API keys or a database. The enquiry form prepares a message locally; visitors choose WhatsApp or email and send it themselves. The two videos are loaded from YouTube only after opening a film. Their posters and the supplied logo are optimized WebP assets.

## UI research
- [21st.dev Hero Video Dialog](https://21st.dev/community/components/dillionverma/hero-video-dialog): reference for the poster-to-player flow; the local implementation uses the [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) focus and dismissal primitives.
- [Tailwind CSS Vite integration](https://tailwindcss.com/docs/installation/using-vite).
- [PRK Visuals’ official YouTube channel](https://www.youtube.com/@prkvisuals): source for the supplied films and the stills used on the site.

Before public launch, have PRK approve the wording and portfolio imagery. The photo gallery, business hours, street address and additional social channels are intentionally omitted because they were not supplied. No domain or DNS changes are included.

## Improvement pass — 14 Dec 2026
- Sticky blurred navbar with active-section highlighting, phone number and solid Enquire CTA; mobile sticky Call / WhatsApp / Enquire action bar.
- Hero "Check your date" enquiry link; warm gold accent alongside the brand aqua; scroll-reveal motion (disabled for prefers-reduced-motion).
- Film cards: letterboxed poster cropped via scale, "Watch film" labels, focus-visible states, centred YouTube channel button naming @prkvisuals.
- Manifesto band, numbered service cards that pre-select the enquiry form's service, and a 4-step enquiry process strip.
- About section now shows a captioned film still instead of repeating the logo.
- Contact: direct WhatsApp/YouTube links, required-field markers, future-only event date, copy-enquiry button, aria-live review.
- Richer footer (nav, phone, email, YouTube, back-to-top); responsive repairs for form rows, tablet services/story/contact, and tap targets.
- SEO/social: Open Graph + Twitter card image, hero preload, ProfessionalService JSON-LD using only the supplied phone/email/YouTube.

Still needed from PRK before launch: approve wording/imagery; photo gallery, business hours, street address, additional socials (e.g. Instagram), domain for canonical/absolute OG URLs, and confirm whether a StaffArc credit should be added to the footer.

## Multi-page edition — 14 Dec 2026
Real pages with clean URLs (small History-API router in `src/main.tsx`, no router dependency): `/` cover, `/films`, `/films/karishma-ali-baig`, `/films/rajashekar-yuvasri`, `/services`, `/about` (manifesto + about + process), `/faq`, `/contact`, plus a branded 404. Old hash links (`/#films`, `/#enquire`, …) redirect to their pages. The enquiry form pre-fills from `/contact?service=…`, `?film=<slug>` and `?note=…`.

`npm run build` also runs `scripts/prerender-meta.mjs`, which writes `dist/<route>/index.html` per route with that page's title/description/canonical/OG tags (canonicals on `https://prkvisuals.com`) plus `dist/404.html`. `public/_redirects` (Netlify-style) and `vercel.json` rewrites are SPA fallbacks only — static route copies and assets are served first. `npm run preview` serves the static route copies via a small middleware in `vite.config.ts`. `public/sitemap.xml` lists all routes.
