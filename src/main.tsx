import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUp, Check, Copy, Mail, MapPin, Menu, Phone, Play, X, MessageCircle, SquarePlay, Camera } from 'lucide-react';
import '@fontsource-variable/dm-sans';
import '@fontsource/dm-serif-display';
import '@fontsource/dm-serif-display/400-italic.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

/* ————————————————————————————————————————————————
   PRK VISUALS — "ISSUE No. 01 · The Wedding Issue"
   Multi-page edition. Ivory magazine cover + contents
   index opening into dark cinema chapters.
   Routes: / · /weddings · /weddings/:slug (legacy /films redirects) · /gallery · /services ·
   /about · /faq · /contact (+ branded 404).
   Routing is a small History-API router (no dependency);
   scripts/prerender-meta.mjs writes a static copy of
   index.html per route with that page's title/meta.
   Facts only: phone/email/YouTube/domain + 2 films.
   Services copy is studio-proposed, client to confirm.
   ———————————————————————————————————————————————— */

const MEDIA = '/media/';
const SITE = 'https://prkvisuals.com';
const phone = '+919110590830';
const phoneDisplay = '+91 91105 90830';
const email = 'prkvisuals@gmail.com';
const channel = 'https://www.youtube.com/@prkvisuals';
const instagram = 'https://www.instagram.com/prk_visuals/';
const locationLabel = 'Trunk Road, Kavali, Nellore, Andhra Pradesh 524201';
const locationUrl = 'https://maps.google.com/?q=14.910583,79.992524';
const locationEmbed = 'https://www.google.com/maps?q=14.910583,79.992524&output=embed';

const films = [
  { id: '-xcKuJpjgpw', slug: 'karishma-ali-baig', title: 'Karishma & Ali Baig', kind: 'Wedding teaser', descriptor: 'A Beautiful Beginning — the teaser.', cover: 'film-one.webp', plate: 'Plate 01' },
  { id: 'a-i4LoDgBj8', slug: 'rajashekar-yuvasri', title: 'Rajashekar & Yuvasri', kind: 'Wedding highlights', descriptor: 'The wedding day, in highlights.', cover: 'film-two.webp', plate: 'Plate 02' },
  { id: 'XlYdP7htzOc', slug: 'dharwik-chowdary-turns-one', title: 'Dharwik Chowdary Turns ONE!', kind: '1st Birthday Teaser', descriptor: '1st Birthday Teaser | Birthday Celebration | 4K', cover: 'film-three.webp', plate: 'Plate 03' },
  { id: 'DysnVtrMYL8', slug: 'baby-samhita-half-saree', title: 'Baby Samhita', kind: 'Half Saree Function Highlights', descriptor: 'Half Saree Function Highlights.', cover: 'film-four.webp', plate: 'Plate 04' },
] as const;
type FilmEntry = (typeof films)[number];

const services = [
  {
    n: '01', title: 'Wedding films', value: 'Wedding film',
    copy: 'The full story of the day — vows, voices and the moments you were too busy living to notice.',
    detail: 'From the first ritual to the last dance, we film the day as it unfolds — the people, the nerves, the laughter in between. Tell us which functions you are planning and we will shape the coverage around them.',
  },
  {
    n: '02', title: 'Wedding photography', value: 'Wedding photography',
    copy: 'Portraits, rituals and the candid frames in between — the day as it actually looked.',
    detail: 'The portraits you will frame, and the candid frames you did not know were being taken. A look exchanged mid-ceremony, a parent mid-laugh — present for everything, in the way of nothing.',
  },
  {
    n: '03', title: 'Teasers & highlights', value: 'Teasers & highlights',
    copy: 'A shorter edit of the day, made to share with everyone who couldn’t be there.',
    detail: 'The day distilled into a film you can send to everyone who could not be there — like the teaser and highlights in Chapter 01. Watch them, then imagine yours.',
  },
] as const;

const serviceOptions = ['Film & photography', 'Wedding film', 'Wedding photography', 'Teasers & highlights', 'Not sure yet'] as const;
const functionOptions = ['Haldi', 'Mehndi', 'Sangeet', 'Wedding', 'Reception', 'Other'] as const;

const chapters = [
  { n: '01', href: '/weddings', label: 'Weddings' },
  { n: '02', href: '/gallery', label: 'Gallery' },
  { n: '03', href: '/services', label: 'Services' },
  { n: '04', href: '/about', label: 'About' },
  { n: '06', href: '/faq', label: 'FAQ' },
] as const;

const contents = [
  { n: '01', href: '/weddings', label: 'Weddings', note: 'Selected work' },
  { n: '02', href: '/gallery', label: 'Gallery', note: 'Real frames' },
  { n: '03', href: '/services', label: 'Services', note: 'Film & photography' },
  { n: '04', href: '/about', label: 'About', note: 'Behind the lens' },
  { n: '05', href: '/about#process', label: 'Process', note: 'How it works' },
  { n: '06', href: '/faq', label: 'Questions', note: 'Good to know' },
  { n: '07', href: '/contact', label: 'Enquiry', note: 'Check your date' },
] as const;

/* Per-page title / description / social image.
   Keep in sync with scripts/prerender-meta.mjs, which
   injects the same values into each static route copy. */
type PageMeta = { title: string; description: string; image: string };
const ROUTE_META: Record<string, PageMeta> = {
  '/': {
    title: 'PRK Visuals | Wedding Films & Photography',
    description: 'PRK Visuals films weddings as they unfold — teasers, highlights and photography. Watch selected weddings and check your date.',
    image: '/media/hero.webp',
  },
  '/weddings': {
    title: 'Weddings | PRK Visuals',
    description: 'Watch selected films by PRK Visuals — wedding teaser, wedding highlights, 1st birthday teaser and half saree highlights. Then check your date.',
    image: '/media/film-two.webp',
  },
  '/weddings/karishma-ali-baig': {
    title: 'Karishma & Ali Baig — Wedding Teaser | PRK Visuals',
    description: 'A Beautiful Beginning — watch Karishma & Ali Baig’s wedding teaser by PRK Visuals, then check your date.',
    image: '/media/film-one.webp',
  },
  '/weddings/rajashekar-yuvasri': {
    title: 'Rajashekar & Yuvasri — Wedding Highlights | PRK Visuals',
    description: 'The wedding day, in highlights — watch Rajashekar & Yuvasri’s wedding film by PRK Visuals, then check your date.',
    image: '/media/film-two.webp',
  },
  '/weddings/dharwik-chowdary-turns-one': {
    title: 'Dharwik Chowdary Turns ONE! — 1st Birthday Teaser | PRK Visuals',
    description: 'Watch Dharwik Chowdary Turns ONE! 1st Birthday Teaser by PRK Visuals, then check your date.',
    image: '/media/film-three.webp',
  },
  '/weddings/baby-samhita-half-saree': {
    title: 'Baby Samhita — Half Saree Function Highlights | PRK Visuals',
    description: 'Watch Baby Samhita Half Saree Function Highlights by PRK Visuals, then check your date.',
    image: '/media/film-four.webp',
  },
  '/gallery': {
    title: 'Gallery — Real Frames | PRK Visuals',
    description: 'Real frames by PRK Visuals — wedding portraits, rituals, family and the small moments between the big ones. Tap any photograph to enlarge.',
    image: '/media/gallery/prk-04.webp',
  },
  '/services': {
    title: 'Services — Wedding Films & Photography | PRK Visuals',
    description: 'Wedding films, wedding photography, teasers and highlights by PRK Visuals. Tell us which moments you want covered and check your date.',
    image: '/media/hero.webp',
  },
  '/about': {
    title: 'About | PRK Visuals — Wedding Films & Photography',
    description: 'PRK Visuals is a wedding film and photography studio drawn to the moments you can’t stage. Our approach, and how booking works.',
    image: '/media/film-one.webp',
  },
  '/faq': {
    title: 'Questions & Answers | PRK Visuals',
    description: 'How to check your date, what to share in an enquiry, and how to reach PRK Visuals — questions, answered.',
    image: '/media/hero.webp',
  },
  '/contact': {
    title: 'Check Your Date — Enquiry | PRK Visuals',
    description: 'Tell PRK Visuals your wedding date, city and the functions you’re planning. Send the enquiry on WhatsApp, by email, or call +91 91105 90830.',
    image: '/media/hero.webp',
  },
};
const NOT_FOUND_META: PageMeta = {
  title: 'Page Not Found | PRK Visuals',
  description: 'This page isn’t in the issue. Browse the weddings, services and enquiry pages of PRK Visuals — wedding films & photography.',
  image: '/media/hero.webp',
};

/* Old single-page hash links → their new pages. */
const HASH_ROUTES: Record<string, string> = {
  '#films': '/weddings',
  '#gallery': '/gallery',
  '#weddings': '/weddings',
  '#services': '/services',
  '#about': '/about',
  '#process': '/about#process',
  '#faq': '/faq',
  '#enquire': '/contact',
  '#contact': '/contact',
  '#top': '/',
};

type Route = { path: string; search: string; hash: string };

function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith('/')) return path.replace(/\/+$/, '') || '/';
  return path || '/';
}

function readRoute(): Route {
  return {
    path: normalizePath(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

/** On first load, map an old hash link (/#films etc.) to its page. */
function initialRoute(): Route {
  const { hash, search } = window.location;
  /* Legacy /films links → /weddings (also redirected in vercel.json). */
  const legacy = normalizePath(window.location.pathname);
  if (legacy === '/films' || legacy.startsWith('/films/')) {
    window.history.replaceState(null, '', legacy.replace(/^\/films/, '/weddings') + search + hash);
  }
  const target = HASH_ROUTES[hash];
  if (target) {
    const url = new URL(target, window.location.origin);
    if (normalizePath(url.pathname) !== normalizePath(window.location.pathname) || hash === '#top') {
      window.history.replaceState(null, '', url.pathname + search + url.hash);
    }
  }
  return readRoute();
}

function setMeta(selector: string, attr: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(attr, value);
}

function applyMeta(path: string) {
  const meta = ROUTE_META[path] ?? NOT_FOUND_META;
  const canonical = SITE + (path === '/' ? '/' : path);
  document.title = meta.title;
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[name="robots"]', 'content', ROUTE_META[path] ? 'index, follow' : 'noindex, follow');
  setMeta('link[rel="canonical"]', 'href', canonical);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', canonical);
  setMeta('meta[property="og:image"]', 'content', SITE + meta.image);
  setMeta('meta[name="twitter:title"]', 'content', meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.description);
  setMeta('meta[name="twitter:image"]', 'content', SITE + meta.image);
}

/** The K-chevron from the logo — the site's only icon language. */
function Chevron({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={`chevron-mark ${className}`} width={size} height={size * 1.35} viewBox="0 0 24 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="prk-chevron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#56D5FB" />
          <stop offset="55%" stopColor="#37B0E1" />
          <stop offset="100%" stopColor="#1E8FC9" />
        </linearGradient>
      </defs>
      <path d="M20 2 L6 16 L20 30 L13 30 L0 16 L13 2 Z" fill="url(#prk-chevron)" />
    </svg>
  );
}

function Folio({ chapter, name, dark = false }: { chapter: string; name: string; dark?: boolean }) {
  return (
    <div className={`folio${dark ? ' folio-dark' : ''}`} aria-hidden="true">
      <span>PRK Visuals — Issue No. 01</span>
      <span className="folio-centre">{name}</span>
      <span className="folio-num">{chapter}</span>
    </div>
  );
}

/** Inner-page opening: folio line + oversized serif title. */
function PageHeader({
  chapter, name, title, note, dark = false,
}: {
  chapter: string; name: string; title: React.ReactNode; note?: React.ReactNode; dark?: boolean;
}) {
  return (
    <div className="page-head">
      <Folio chapter={chapter} name={name} dark={dark} />
      <div className="chapter-head page-head-row">
        <h1>{title}</h1>
        {note && <p className="chapter-note">{note}</p>}
      </div>
    </div>
  );
}

function FilmDialog({ film, children }: { film: FilmEntry; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="player">
          <header className="player-head">
            <div>
              <p className="folio-label aqua">{film.plate} · {film.kind}</p>
              <Dialog.Title>{film.title}</Dialog.Title>
            </div>
            <Dialog.Close className="icon-button" aria-label="Close wedding"><X size={22} /></Dialog.Close>
          </header>
          <Dialog.Description className="sr-only">Watch the selected PRK Visuals wedding, or open it on YouTube.</Dialog.Description>
          {open && (
            <iframe
              title={`${film.title} — ${film.kind}`}
              src={`https://www.youtube-nocookie.com/embed/${film.id}?autoplay=1&rel=0`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          <div className="player-foot">
            <a href={`https://www.youtube.com/watch?v=${film.id}`} target="_blank" rel="noreferrer">Watch on YouTube ↗</a>
            <a
              href={`/contact?film=${film.slug}`}
              className="player-enquire"
              onClick={() => setOpen(false)}
            >
              Enquire for your date <ArrowRight size={15} />
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FilmPlate({ film, offset = false, hero = false }: { film: FilmEntry; offset?: boolean; hero?: boolean }) {
  return (
    <article className={`film-plate reveal${offset ? ' is-offset' : ''}${hero ? ' is-hero' : ''}`}>
      <FilmDialog film={film}>
        <button type="button" className={`film-frame${film.cover === 'film-two.webp' ? ' is-letterboxed' : ''}`} aria-label={`Play film — ${film.title}, ${film.kind.toLowerCase()}`}>
          <img src={MEDIA + film.cover} width="1280" height="720" alt="" loading="lazy" />
          <span className="film-kind-chip" aria-hidden="true">{film.kind}</span>
          <span className="play-disc" aria-hidden="true"><Play size={24} fill="currentColor" /></span>
          <span className="film-play-label" aria-hidden="true">Play film</span>
        </button>
      </FilmDialog>
      <div className="film-caption">
        <p className="folio-label aqua">{film.plate} · {film.kind}</p>
        <h3>{hero ? <>{film.title}</> : <a href={`/weddings/${film.slug}`}>{film.title}</a>}</h3>
        <p className="film-descriptor">{film.descriptor}</p>
        <div className="film-links">
          <FilmDialog film={film}>
            <button type="button" className="watch-link"><Chevron size={12} /> Watch film</button>
          </FilmDialog>
          {!hero && (
            <a href={`/weddings/${film.slug}`} className="watch-link film-page-link">
              Film page <ArrowRight size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function FilmsFoot({ variant }: { variant: 'home' | 'films' }) {
  return (
    <div className="films-foot reveal">
      <a href={channel} target="_blank" rel="noreferrer" className="films-channel">
        <Chevron size={13} /> More weddings on YouTube — @prkvisuals ↗
      </a>
      {variant === 'home' ? (
        <p className="films-cta">The full chapter <a href="/weddings">All weddings <ArrowRight size={15} /></a></p>
      ) : (
        <p className="films-cta">Like what you see? <a href="/contact">Check your date <ArrowRight size={15} /></a></p>
      )}
    </div>
  );
}

/** Ink enquiry band that closes the inner pages (and the cover). */
function EnquiryCta({ href = '/contact', heading }: { href?: string; heading?: React.ReactNode }) {
  return (
    <section className="chapter chapter-ink cta-band" aria-label="Check your date">
      <div className="shell cta-band-inner reveal">
        <div>
          <p className="folio-label aqua">Chapter 06 · Enquiry</p>
          <h2>{heading ?? <>Tell us your <em>date.</em></>}</h2>
          <p className="cta-band-note">
            Share your date, city and the functions you’re planning — even if
            some details are still undecided. We’ll take it from there.
          </p>
        </div>
        <div className="cta-band-actions">
          <a className="btn btn-paper" href={href}>Check your date <ArrowRight size={16} /></a>
          <a className="cta-band-phone" href={`tel:${phone}`}>{phoneDisplay}</a>
        </div>
      </div>
    </section>
  );
}

/* ————————————————— Sections (shared across pages) ————————————————— */

const heroSlides = [
  { src: 'hero-ceremony.webp', alt: 'A couple at their wedding ceremony, photographed by PRK Visuals', label: 'The ceremony' },
  { src: 'gallery/prk-10.webp', alt: 'A bride in profile with a red veil', label: 'The details' },
  { src: 'hero-couple.webp', alt: 'A bride smiling at the groom in warm backlight, photographed by PRK Visuals', label: 'The couple' },
  { src: 'gallery/prk-11.webp', alt: 'A wedding ritual with flowers', label: 'The rituals' },
  { src: 'hero-last.webp', alt: 'A family jumping together in silhouette against a golden sunset', label: 'The celebration' },
] as const;

function Cover() {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (new URLSearchParams(window.location.search).has('noanim')) return;
    const id = window.setInterval(() => setSlide((v) => (v + 1) % heroSlides.length), 4500);
    return () => window.clearInterval(id);
  }, [paused]);
  return (
    <section id="top" className="cover poster" aria-labelledby="cover-title"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <figure className="poster-photo poster-slides" aria-label="PRK Visuals wedding photographs">
        {heroSlides.map((h, i) => (
          <img key={h.src} src={MEDIA + h.src} alt={i === slide ? h.alt : ''}
            className={`poster-slide poster-slide-${i + 1}${i === slide ? ' is-active' : ''}`}
            loading={i === 0 ? 'eager' : 'lazy'} aria-hidden={i !== slide} />
        ))}
      </figure>
      <div className="poster-copy">
        <p className="poster-eyebrow"><span className="eyebrow-dot" aria-hidden="true" /> Wedding films &amp; photography</p>
        <h1 id="cover-title" className="poster-title">Filmed with<br/><em>feeling.</em></h1>
        <p className="poster-sub">The vows, the voices, the moments you were too busy living to notice — filmed as your day unfolds.</p>
        <div className="cover-ctas">
          <a className="btn btn-cream" href="/contact">Book your date <ArrowRight size={16} /></a>
          <FilmDialog film={films[1]}>
            <button type="button" className="poster-watch"><span className="watch-disc"><Play size={13} fill="currentColor" /></span> Watch a wedding</button>
          </FilmDialog>
        </div>
        <p className="poster-meta">Weddings <span aria-hidden="true">·</span> Receptions <span aria-hidden="true">·</span> Teasers <span aria-hidden="true">·</span> Highlights</p>
        {slide === heroSlides.length - 1 && (
          <a className="poster-instagram" href={instagram} target="_blank" rel="noreferrer">
            <Camera size={15} /> More on Instagram — @prk_visuals
          </a>
        )}
        <div className="poster-dots" role="tablist" aria-label="Hero photographs">
          {heroSlides.map((h, i) => (
            <button key={h.src} type="button" role="tab" aria-selected={i === slide}
              aria-label={`Show photograph ${i + 1}: ${h.label}`}
              className={i === slide ? 'is-active' : undefined}
              onClick={() => setSlide(i)}>
              <span aria-hidden="true" />
            </button>
          ))}
          <span className="poster-slide-label" aria-hidden="true">
            {String(slide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')} — {heroSlides[slide].label}
          </span>
        </div>
      </div>
      <a className="poster-scroll" href="#weddings" aria-label="Scroll to weddings"><span aria-hidden="true" /></a>
    </section>
  );
}

/** Chapter 01 on the cover: featured films preview. */
function FilmsPreview() {
  return (
    <section id="weddings" className="chapter chapter-ink films" aria-labelledby="weddings-title">
      <div className="shell">
        <Folio chapter="01" name="Weddings" dark />
        <div className="chapter-head reveal">
          <h2 id="weddings-title">Selected <em>weddings.</em></h2>
          <p className="chapter-note">Four films, four very different days.<br />Press play — then imagine yours.</p>
        </div>
        <div className="film-grid">
          {films.map((film) => (
            <FilmPlate key={film.id} film={film} />
          ))}
        </div>
        <FilmsFoot variant="home" />
      </div>
    </section>
  );
}


const gallery = Array.from({length:17},(_,i)=>`gallery/prk-${String(i+1).padStart(2,'0')}.webp`);
function GalleryPreview(){
 const [lightbox,setLightbox]=useState<string|null>(null);
 useEffect(()=>{
  if(!lightbox)return;
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setLightbox(null);};
  document.addEventListener('keydown',onKey);
  document.body.style.overflow='hidden';
  return ()=>{document.removeEventListener('keydown',onKey);document.body.style.overflow='';};
 },[lightbox]);
 const rows=[gallery.slice(0,9),gallery.slice(9)];
 return <section id="gallery" className="chapter gallery">
 <div className="shell">
 <Folio chapter="02" name="Gallery" />
 <div className="chapter-head reveal"><h2>Real <em>frames.</em></h2><p className="chapter-note">Weddings, family and the small moments<br/>between the big ones. Tap any frame.<br/><a href="/gallery" className="gallery-open-link">Open full gallery <ArrowRight size={14} /></a></p></div>
 </div>
 <div className="frames-marquee" aria-label="PRK Visuals wedding photographs, scrolling gallery">
  {rows.map((row,r)=>(
   <div key={r} className={`frames-row frames-row-${r+1}`}>
    <div className="frames-track">
     {[0,1].map(dup=>(
      <div key={dup} className="frames-set" aria-hidden={dup===1||undefined}>
       {row.map((g,i)=>(
        <button key={g} type="button" className={`frame-card frame-${(i+r)%3}`}
          tabIndex={dup===1?-1:undefined}
          aria-label={`Open PRK Visuals photograph ${r*9+i+1}`}
          onClick={()=>setLightbox(g)}>
         <img src={MEDIA+g} alt={dup===1?'':`PRK Visuals wedding photograph ${r*9+i+1}`} loading="lazy" draggable={false} />
         <span className="frame-chip">PRK · {String(r*9+i+1).padStart(2,'0')}</span>
        </button>
       ))}
      </div>
     ))}
    </div>
   </div>
  ))}
 </div>
 {lightbox&&(
  <div className="frame-lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer" onClick={()=>setLightbox(null)}>
   <img src={MEDIA+lightbox} alt="PRK Visuals wedding photograph, enlarged" />
   <button type="button" className="frame-lightbox-close" aria-label="Close photograph">×</button>
  </div>
 )}
 </section>;
}

function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((dup) => (
          <span key={dup} className="ticker-run">
            {['wedding films', 'photography', 'teasers', 'highlights', 'check your date'].map((w) => (
              <span key={w} className="ticker-item">{w} <Chevron size={13} /></span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

function Manifesto() {
  return (
    <section className="chapter manifesto" aria-label="Our approach">
      <div className="shell manifesto-grid">
        <span className="chapter-numeral" aria-hidden="true">§</span>
        <div className="reveal">
          <p className="folio-label">Interlude — The editor’s letter</p>
          <blockquote>
            You will be in every photograph, and still miss half your own wedding.
            We film the half you <em>missed.</em>
          </blockquote>
          <p className="drop-cap">
            A wedding day moves faster than anyone expects. Between the rituals and the
            photographs, the small things slip past — a parent’s expression, a friend
            mid-laugh, the quiet second before you walk in. We stay close, stay
            unobtrusive, and film the day as it unfolds, so what you watch later
            feels like being there again.
          </p>
        </div>
      </div>
    </section>
  );
}

function ServicesIndex({ detail = false }: { detail?: boolean }) {
  return (
    <div className="index-rows">
      {services.map((s) => (
        <article key={s.n} className="index-row reveal">
          <span className="index-num" aria-hidden="true">{s.n}</span>
          <h3>{s.title}</h3>
          <div className="index-copy">
            <p>{s.copy}</p>
            {detail && <p className="index-detail">{s.detail}</p>}
          </div>
          <a
            href={`/contact?service=${encodeURIComponent(s.value)}`}
            className="index-link"
            aria-label={`Enquire about ${s.title.toLowerCase()}`}
          >
            Enquire <Chevron size={12} />
          </a>
        </article>
      ))}
    </div>
  );
}

function ServicesSummary() {
  return (
    <section id="services" className="chapter services" aria-labelledby="services-title">
      <div className="shell">
        <Folio chapter="02" name="Services" />
        <div className="chapter-head reveal">
          <h2 id="services-title">What we <em>make.</em></h2>
          <p className="chapter-note">Tell us which moments you want covered.<br />We’ll talk through what fits your day.</p>
        </div>
        <ServicesIndex />
        <p className="services-note reveal">
          Every wedding is quoted individually — share your date for a tailored proposal.
          <a href="/services" className="services-all">All services <ArrowRight size={14} /></a>
        </p>
      </div>
    </section>
  );
}

function AboutSpread() {
  return (
    <section id="about" className="chapter about" aria-labelledby="about-title">
      <div className="shell">
        <Folio chapter="03" name="Behind the Lens" />
        <div className="about-grid">
          <figure className="plate about-plate reveal">
            <div className="plate-mat">
              <img src={MEDIA + 'film-one.webp'} alt="Karishma and Ali Baig on their wedding day, from their PRK Visuals wedding teaser" width="1280" height="720" loading="lazy" />
            </div>
            <figcaption>
              <span>Plate 03 — From the wedding of Karishma &amp; Ali Baig</span>
              <span className="plate-folio">About</span>
            </figcaption>
          </figure>
          <div className="about-copy reveal">
            <h2 id="about-title">About <em>PRK Visuals.</em></h2>
            <p className="lede">A wedding film and photography studio, drawn to the moments you can’t stage.</p>
            <p>
              A look exchanged mid-ceremony. A laugh breaking through the nerves.
              The people who make it your day. That is the film we are there to make —
              present for everything, in the way of nothing.
            </p>
            <p className="signature">— PRK Visuals</p>
            <div className="about-contact">
              <a href={`tel:${phone}`}>{phoneDisplay}</a>
              <a href={`mailto:${email}`}>{email}</a>
              <a href={channel} target="_blank" rel="noreferrer">YouTube — @prkvisuals ↗</a>
            </div>
            <a href="/contact" className="text-link">Tell us about your wedding <ArrowRight size={15} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section id="process" className="chapter process" aria-labelledby="process-title">
      <div className="shell">
        <Folio chapter="04" name="How It Works" />
        <div className="chapter-head reveal">
          <h2 id="process-title">From first message<br />to <em>final film.</em></h2>
        </div>
        <ol className="process-grid">
          {[
            ['Check your date', 'Send your date, city and the functions you’re planning — WhatsApp is fastest.'],
            ['We talk it through', 'A short call to understand your day, then coverage shaped around it.'],
            ['Your wedding day', 'We film and photograph as it happens — present for everything, in the way of nothing.'],
            ['Relive it', 'Your film and photographs, ready to watch, share and keep.'],
          ].map(([title, copy], i) => (
            <li key={title} className="reveal">
              <span className="process-num" aria-hidden="true">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section id="faq" className="chapter faq" aria-labelledby="faq-title">
      <div className="shell">
        <Folio chapter="05" name="Questions" />
        <div className="faq-grid">
          <div className="faq-head reveal">
            <h1 id="faq-title">Questions,<br /><em>answered.</em></h1>
            <p className="faq-note">Still unsure?<br /><a href={`tel:${phone}`}>Call {phoneDisplay}</a></p>
          </div>
          <div className="faq-list reveal">
            {[
              ['How do we check if our date is available?', 'Send your date and city on WhatsApp, by email, or through the enquiry form. We’ll confirm availability and talk through what you’d like covered.'],
              ['What should we share in the enquiry?', 'Your wedding date, venue or city, and which functions you’d like covered — haldi, wedding, reception, or all of them. Rough details are fine; everything else can be decided together.'],
              ['Can we book film and photography together?', 'Yes — choose “Film & photography” in the enquiry, or tell us if you only need one of them.'],
              ['Where can we watch more of your work?', 'On our YouTube channel, @prkvisuals, and on Instagram, @prk_visuals. The two weddings in Chapter 01 are a good place to start.'],
              ['How do we reach you quickly?', `Call or WhatsApp ${phoneDisplay}, or email ${email}.`],
            ].map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  <span>{q}</span>
                  <Chevron size={14} className="faq-chevron" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ————————————————— Enquiry form (Chapter 06) ————————————————— */

type FormState = {
  date: string; city: string; name: string; whatsapp: string;
  service: string; functions: string[]; note: string;
};
type FormErrors = Partial<Record<'date' | 'city' | 'name' | 'whatsapp', string>>;

type EnquiryProps = {
  form: FormState;
  errors: FormErrors;
  message: string;
  copied: 'idle' | 'done' | 'failed';
  sent: boolean;
  today: string;
  formRef: React.RefObject<HTMLFormElement | null>;
  set: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  toggleFunction: (fn: string) => void;
  sendWhatsApp: (e: FormEvent) => void;
  sendEmail: () => void;
  copyMessage: () => void;
};

function EnquirySection({
  form, errors, message, copied, sent, today, formRef,
  set, toggleFunction, sendWhatsApp, sendEmail, copyMessage,
}: EnquiryProps) {
  return (
    <section id="enquire" className="chapter chapter-ink enquire" aria-labelledby="enquire-title">
      <div className="shell">
        <Folio chapter="06" name="Enquiry" dark />
        <div className="enquire-grid">
          <div className="enquire-copy reveal">
            <h1 id="enquire-title">Tell us your <em>date.</em></h1>
            <p className="lede">
              Share your date, city and the functions you’re planning — even if
              some details are still undecided. We’ll take it from there.
            </p>
            <div className="contact-rows">
              <a href={`tel:${phone}`}>
                <span className="folio-label aqua">Call / WhatsApp</span>
                <span className="contact-value">{phoneDisplay}</span>
              </a>
              <a href={`mailto:${email}`}>
                <span className="folio-label aqua">Email</span>
                <span className="contact-value">{email}</span>
              </a>
              <a href={channel} target="_blank" rel="noreferrer">
                <span className="folio-label aqua">YouTube</span>
                <span className="contact-value">@prkvisuals ↗</span>
              </a>
              <a href={instagram} target="_blank" rel="noreferrer">
                <span className="folio-label aqua">Instagram</span>
                <span className="contact-value">@prk_visuals ↗</span>
              </a>
              <a href={locationUrl} target="_blank" rel="noreferrer">
                <span className="folio-label aqua">Location</span>
                <span className="contact-value">{locationLabel} ↗</span>
              </a>
            </div>
            <div className="location-map">
              <iframe title="PRK Visuals location — Kavali, Andhra Pradesh" src={locationEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
            <p className="enquire-steps">1 · You send the enquiry&nbsp;&nbsp;→&nbsp;&nbsp;2 · We confirm your date&nbsp;&nbsp;→&nbsp;&nbsp;3 · We talk through coverage</p>
          </div>

          <form ref={formRef} className="enquiry-form reveal" onSubmit={sendWhatsApp} noValidate>
            <h2 className="form-title">Wedding enquiry</h2>

            <div className="field-row">
              <div className="field">
                <label htmlFor="f-date">Wedding date <span className="req">(required)</span></label>
                <input id="f-date" name="date" type="date" min={today} value={form.date}
                  onChange={(e) => set('date', e.currentTarget.value)}
                  aria-invalid={!!errors.date} aria-describedby={errors.date ? 'e-date' : 'h-date'} />
                {errors.date ? <p className="field-error" id="e-date" role="alert">{errors.date}</p>
                  : <p className="field-hint" id="h-date">Not fixed yet? Pick your best guess.</p>}
              </div>
              <div className="field">
                <label htmlFor="f-city">Venue or city <span className="req">(required)</span></label>
                <input id="f-city" name="city" type="text" autoComplete="address-level2" maxLength={140}
                  placeholder="Venue or city" value={form.city}
                  onChange={(e) => set('city', e.currentTarget.value)}
                  aria-invalid={!!errors.city} aria-describedby={errors.city ? 'e-city' : undefined} />
                {errors.city && <p className="field-error" id="e-city" role="alert">{errors.city}</p>}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="f-name">Your name <span className="req">(required)</span></label>
                <input id="f-name" name="name" type="text" autoComplete="name" maxLength={100}
                  placeholder="Your name" value={form.name}
                  onChange={(e) => set('name', e.currentTarget.value)}
                  aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
                {errors.name && <p className="field-error" id="e-name" role="alert">{errors.name}</p>}
              </div>
              <div className="field">
                <label htmlFor="f-whatsapp">Your WhatsApp number <span className="opt">optional</span></label>
                <input id="f-whatsapp" name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" maxLength={20}
                  placeholder="+91 …" value={form.whatsapp}
                  onChange={(e) => set('whatsapp', e.currentTarget.value)}
                  aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? 'e-whatsapp' : undefined} />
                {errors.whatsapp && <p className="field-error" id="e-whatsapp" role="alert">{errors.whatsapp}</p>}
              </div>
            </div>

            <fieldset className="field chips-field">
              <legend>I’m interested in</legend>
              <div className="chips" role="radiogroup" aria-label="I’m interested in">
                {serviceOptions.map((opt) => (
                  <button key={opt} type="button" role="radio" aria-checked={form.service === opt}
                    className={`chip${form.service === opt ? ' is-selected' : ''}`}
                    onClick={() => set('service', opt)}>
                    {opt}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="field chips-field">
              <legend>Functions to cover <span className="opt">optional</span></legend>
              <div className="chips">
                {functionOptions.map((fn) => (
                  <button key={fn} type="button" aria-pressed={form.functions.includes(fn)}
                    className={`chip${form.functions.includes(fn) ? ' is-selected' : ''}`}
                    onClick={() => toggleFunction(fn)}>
                    {fn}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor="f-note">Anything else we should know? <span className="opt">optional</span></label>
              <textarea id="f-note" name="note" rows={3} maxLength={1000}
                placeholder="Venue details, timings, a film of ours you liked…"
                value={form.note} onChange={(e) => set('note', e.currentTarget.value)} />
            </div>

            <div className="message-preview" aria-label="Your message preview">
              <p className="folio-label aqua">Your message</p>
              <pre>{message}</pre>
              <p className="preview-note">Nothing is sent until you press send in WhatsApp.</p>
            </div>

            <button type="submit" className="btn btn-paper btn-submit">
              <MessageCircle size={17} /> Send enquiry on WhatsApp <ArrowRight size={16} />
            </button>
            <div className="form-fallbacks">
              <button type="button" className="fallback-link" onClick={sendEmail}>Send by email instead</button>
              <button type="button" className="fallback-link" onClick={copyMessage}>
                {copied === 'done' ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy enquiry</>}
              </button>
            </div>
            {copied === 'failed' && <p className="field-error" role="alert">Couldn’t copy — long-press to select the message above.</p>}
            {sent && <p className="sent-note" role="status">Opening WhatsApp… If it didn’t open, call us on {phoneDisplay}.</p>}
            <p className="form-trust">No spam, no obligation — this opens WhatsApp with your message ready to send.</p>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ————————————————— Pages ————————————————— */

function FilmsPage() {
  return (
    <>
      <section id="weddings" className="chapter chapter-ink films page-films" aria-labelledby="weddings-page-title">
        <div className="shell">
          <PageHeader
            chapter="01" name="Weddings" dark
            title={<span id="weddings-page-title">Selected <em>weddings.</em></span>}
            note={<>Four films, four very different days.<br />Press play — then imagine yours.</>}
          />
          <div className="film-grid">
            {films.map((film) => (
              <FilmPlate key={film.id} film={film} />
            ))}
          </div>
          <FilmsFoot variant="films" />
        </div>
      </section>
      <Ticker />
      <Manifesto />
      <EnquiryCta />
    </>
  );
}

function FilmPage({ film }: { film: FilmEntry }) {
  const other = films.find((f) => f.slug !== film.slug)!;
  const [first, second] = film.title.split(' & ');
  return (
    <>
      <section className="chapter chapter-ink films page-film" aria-labelledby="film-page-title">
        <div className="shell">
          <PageHeader
            chapter="01" name={`${film.plate} · ${film.kind}`} dark
            title={<span id="film-page-title">{second ? <>{first} <em>&amp; {second}.</em></> : film.title}</span>}
            note={<>{film.descriptor}<br /><a href="/weddings" className="page-head-back">← All weddings</a></>}
          />
          <FilmPlate film={film} hero />
        </div>
      </section>

      <section className="chapter film-detail" aria-labelledby="film-detail-title">
        <div className="shell film-detail-grid">
          <div className="reveal">
            <p className="folio-label">About this wedding</p>
            <h2 id="film-detail-title">{film.descriptor}</h2>
            <p className="film-detail-copy">
              {film.kind === 'Wedding teaser'
                ? 'A teaser is the day in miniature — the first look, the nerves, the celebration beginning. It is made to be shared, and to make everyone who watches it wish they had been there.'
                : 'Highlights gather the day into one film — the rituals, the people, the moments in between — so the whole wedding can be relived in a single sitting.'}
            </p>
            <p className="film-detail-copy">
              Want a film like this of your day? Tell us your date and the
              functions you’re planning, and we’ll talk through what fits.
            </p>
            <div className="film-detail-actions">
              <a className="btn btn-ink" href={`/contact?film=${film.slug}`}>Enquire for your date <ArrowRight size={16} /></a>
              <a className="text-link" href={`https://www.youtube.com/watch?v=${film.id}`} target="_blank" rel="noreferrer">
                <Chevron size={13} /> Watch on YouTube ↗
              </a>
            </div>
          </div>
          <aside className="other-film reveal" aria-label="The other wedding">
            <p className="folio-label">Also in Chapter 01</p>
            <a href={`/weddings/${other.slug}`} className="other-film-plate">
              <span className="other-film-mat">
                <img src={MEDIA + other.cover} width="1280" height="720" alt="" loading="lazy" />
              </span>
              <span className="folio-label other-film-kind">{other.plate} · {other.kind}</span>
              <span className="other-film-title">{other.title}</span>
              <span className="other-film-link">Watch this wedding <ArrowRight size={14} /></span>
            </a>
            <a href={channel} target="_blank" rel="noreferrer" className="text-link">
              <Chevron size={13} /> More weddings on YouTube — @prkvisuals ↗
            </a>
          </aside>
        </div>
      </section>

      <EnquiryCta href={`/contact?film=${film.slug}`} heading={<>Your day, <em>next.</em></>} />
    </>
  );
}


/* ——— Gallery page: all 17 client photographs, masonry + lightbox.
   Touch / hover a frame and its caption text starts moving
   (marquee strip + caption rise); tap again / click to enlarge. ——— */
const galleryDims: Array<[number, number]> = [
  [1600,971],[1173,1600],[1200,1600],[1600,1067],[1600,1009],[1600,1080],
  [1600,1103],[1600,1115],[1600,1000],[1600,1067],[1600,1067],[1280,1600],
  [1280,1600],[1600,1067],[1600,1067],[1600,1000],[1280,1600],
];
const galleryWords = [
  'Real frames', 'Family first', 'Small moments', 'The bride',
  'Golden light', 'Colour & joy', 'Open skies', 'Little celebrations',
  'Quiet seconds', 'The details', 'The rituals', 'Blessings',
  'Bride in gold', 'The couple', 'The celebration', 'As it happened',
  'Filmed with feeling',
];

function GalleryPage() {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [touched, setTouched] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const step = useCallback((dir: 1 | -1) => {
    setLightbox((cur) => (cur === null ? cur : (cur + dir + gallery.length) % gallery.length));
  }, []);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [lightbox, step]);

  const openCard = (i: number) => {
    /* Touch screens: first tap wakes the moving text, second tap opens.
       Mouse / keyboard: hover already moves the text, click opens. */
    if (window.matchMedia('(hover: none)').matches && touched !== i) {
      setTouched(i);
      return;
    }
    setLightbox(i);
  };

  return (
    <>
      <section id="gallery-page" className="chapter gallery-page" aria-labelledby="gallery-page-title">
        <div className="shell">
          <PageHeader
            chapter="02" name="Gallery"
            title={<span id="gallery-page-title">Real <em>frames.</em></span>}
            note={<>All 17 photographs — weddings, family and<br />the small moments between the big ones.<br />Touch a frame, watch the text move,<br />tap again to enlarge.</>}
          />
          <div className="masonry" aria-label="PRK Visuals wedding photographs">
            {gallery.map((g, i) => (
              <button
                key={g} type="button"
                className={`masonry-card${touched === i ? ' is-touched' : ''}`}
                aria-label={`Photograph ${i + 1} of ${gallery.length} — ${galleryWords[i]}. Activate to enlarge.`}
                onClick={() => openCard(i)}
                onPointerDown={() => setTouched(i)}
                onMouseEnter={() => setTouched(i)}
                onFocus={() => setTouched(i)}
              >
                <img
                  src={MEDIA + g}
                  alt={`PRK Visuals wedding photograph ${i + 1} — ${galleryWords[i].toLowerCase()}`}
                  width={galleryDims[i][0]} height={galleryDims[i][1]}
                  loading={i < 4 ? 'eager' : 'lazy'} draggable={false}
                />
                <span className="masonry-shade" aria-hidden="true" />
                <span className="masonry-caption" aria-hidden="true">
                  <span className="masonry-word">{galleryWords[i]}</span>
                  <span className="masonry-num">PRK · {String(i + 1).padStart(2, '0')} / {gallery.length}</span>
                </span>
                <span className="masonry-marquee" aria-hidden="true">
                  <span className="masonry-marquee-track">
                    {[0, 1].map((dup) => (
                      <span key={dup} className="masonry-marquee-run">
                        {`${galleryWords[i]} · PRK Visuals · real frames · `.repeat(3)}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="masonry-tap" aria-hidden="true">Tap again to open</span>
              </button>
            ))}
          </div>
          <p className="gallery-page-foot reveal">
            Want frames like these from your day?
            <a href="/contact" className="services-all">Check your date <ArrowRight size={14} /></a>
          </p>
        </div>
      </section>
      <Ticker />
      <EnquiryCta />
      {lightbox !== null && (
        <div
          className="frame-lightbox gallery-lightbox" role="dialog" aria-modal="true"
          aria-label={`Photograph ${lightbox + 1} of ${gallery.length}`}
          onClick={() => setLightbox(null)}
          onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
          }}
        >
          <figure className="gallery-lightbox-figure" onClick={(e) => e.stopPropagation()}>
            <img
              key={gallery[lightbox]} src={MEDIA + gallery[lightbox]}
              alt={`PRK Visuals wedding photograph ${lightbox + 1} — ${galleryWords[lightbox].toLowerCase()}, enlarged`}
              width={galleryDims[lightbox][0]} height={galleryDims[lightbox][1]}
            />
            <figcaption>
              <span className="gallery-lightbox-word">{galleryWords[lightbox]}</span>
              <span>{lightbox + 1} / {gallery.length} · swipe or use arrows</span>
            </figcaption>
          </figure>
          <button type="button" className="frame-lightbox-close" aria-label="Close photograph"
            onClick={() => setLightbox(null)}>×</button>
          <button type="button" className="gallery-lightbox-nav gallery-lightbox-prev" aria-label="Previous photograph"
            onClick={(e) => { e.stopPropagation(); step(-1); }}>←</button>
          <button type="button" className="gallery-lightbox-nav gallery-lightbox-next" aria-label="Next photograph"
            onClick={(e) => { e.stopPropagation(); step(1); }}>→</button>
        </div>
      )}
    </>
  );
}

function ServicesPage() {
  return (
    <>
      <section id="services" className="chapter services page-services" aria-labelledby="services-page-title">
        <div className="shell">
          <PageHeader
            chapter="02" name="Services"
            title={<span id="services-page-title">What we <em>make.</em></span>}
            note={<>Tell us which moments you want covered.<br />We’ll talk through what fits your day.</>}
          />
          <ServicesIndex detail />
          <div className="combo-band reveal">
            <div>
              <p className="folio-label">Film &amp; photography, together</p>
              <p className="combo-copy">
                Most couples book both — one team, one way of seeing the day,
                nothing missed between the stills and the film. Not sure yet?
                That is fine too; tell us your date and we will talk it through.
              </p>
            </div>
            <div className="combo-actions">
              <a className="btn btn-ink" href={`/contact?service=${encodeURIComponent('Film & photography')}`}>
                Enquire for both <ArrowRight size={16} />
              </a>
              <a className="text-link" href={`/contact?service=${encodeURIComponent('Not sure yet')}`}>
                Not sure yet <ArrowRight size={15} />
              </a>
            </div>
          </div>
          <p className="services-note reveal">
            Every wedding is quoted individually — share your date for a tailored proposal.
            <a href="/faq" className="services-all">Questions, answered <ArrowRight size={14} /></a>
          </p>
        </div>
      </section>
      <ProcessSection />
      <EnquiryCta />
    </>
  );
}

function AboutPage() {
  return (
    <>
      <section id="about" className="chapter page-about" aria-labelledby="about-page-title">
        <div className="shell">
          <PageHeader
            chapter="03" name="Behind the Lens"
            title={<span id="about-page-title">Behind the <em>lens.</em></span>}
            note={<>A wedding film and photography studio,<br />drawn to the moments you can’t stage.</>}
          />
          <figure className="plate page-about-plate reveal">
            <div className="plate-mat">
              <picture>
                
                <img src={MEDIA + 'gallery/prk-04.webp'} alt="A bride smiling during her wedding ceremony" width="1280" height="580" />
              </picture>
            </div>
            <figcaption>
              <span>Plate 00 — From the wedding of Rajashekar &amp; Yuvasri</span>
              <span className="plate-folio">About</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <Manifesto />
      <AboutSpread />
      <ProcessSection />
      <EnquiryCta />
    </>
  );
}

function NotFoundPage() {
  return (
    <>
      <section className="chapter page-notfound" aria-labelledby="notfound-title">
        <div className="shell">
          <PageHeader
            chapter="404" name="Not in this issue"
            title={<span id="notfound-title">This page isn’t<br /><em>in the issue.</em></span>}
            note={<>The page you’re looking for may have moved<br />when the site grew into chapters.</>}
          />
          <nav className="contents notfound-contents" aria-label="Contents">
            <p className="contents-head"><span>Contents</span><span aria-hidden="true">↓</span></p>
            <div className="contents-grid">
              {contents.map((c) => (
                <a key={c.href} href={c.href} className="contents-cell">
                  <span className="contents-num">{c.n}</span>
                  <span className="contents-label">{c.label}</span>
                  <span className="contents-note">{c.note}</span>
                  <Chevron size={12} />
                </a>
              ))}
            </div>
          </nav>
          <p className="notfound-home">
            <a href="/" className="text-link"><Chevron size={13} /> Back to the cover</a>
          </p>
        </div>
      </section>
      <EnquiryCta />
    </>
  );
}

/* ————————————————— App shell + router ————————————————— */

function App() {
  const [route, setRoute] = useState<Route>(initialRoute);
  const [nav, setNav] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const [sent, setSent] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState<FormState>({
    date: '', city: '', name: '', whatsapp: '',
    service: 'Not sure yet', functions: [], note: '',
  });
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(() =>
    typeof window !== 'undefined' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !new URLSearchParams(window.location.search).has('noanim'));
  const loaderRef = useRef<HTMLDivElement>(null);

  /* Logo loading animation: logo rises, cyan line fills, curtain lifts.
     Runs once on first load, max ~1.5s, never blocks interaction after. */
  useEffect(() => {
    if (!loading) return;
    const el = loaderRef.current;
    if (!el) { setLoading(false); return; }
    const tl = gsap.timeline({ onComplete: () => setLoading(false) });
    tl.fromTo(el.querySelector('.loader-logo'), { y: 26, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' })
      .fromTo(el.querySelector('.loader-bar span'), { scaleX: 0 },
        { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.25')
      .fromTo(el.querySelector('.loader-tag'), { opacity: 0, letterSpacing: '.5em' },
        { opacity: 1, letterSpacing: '.32em', duration: 0.6, ease: 'power2.out' }, '-=0.6')
      .to(el, { yPercent: -100, duration: 0.65, ease: 'power4.inOut', delay: 0.12 });
    const failSafe = window.setTimeout(() => setLoading(false), 2600);
    return () => { window.clearTimeout(failSafe); tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const prettyDate = form.date
    ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(form.date + 'T00:00:00'))
    : '';

  const message = useMemo(() => {
    const lines = [
      `Hello PRK Visuals, I’m ${form.name.trim() || '…'}.`,
      prettyDate && `I’d like to check our date: ${prettyDate}`,
      form.city.trim() && `Venue / city: ${form.city.trim()}`,
      `Interested in: ${form.service}`,
      form.functions.length > 0 && `Functions: ${form.functions.join(', ')}`,
      form.whatsapp.trim() && `My WhatsApp: ${form.whatsapp.trim()}`,
      form.note.trim(),
    ].filter(Boolean) as string[];
    return lines.join('\n');
  }, [form, prettyDate]);

  /* ——— Router: pushState navigation, popstate, click interception ——— */
  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    window.history.pushState(null, '', url.pathname + url.search + url.hash);
    setNav(false);
    setRoute(readRoute());
  }, []);

  useEffect(() => {
    const onPop = () => { setNav(false); setRoute(readRoute()); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      /* In-page anchors (skip link, #process on /about) keep native behaviour
         unless they are old single-page hashes pointing at another page. */
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
        const mapped = HASH_ROUTES[url.hash];
        if (!mapped || normalizePath(new URL(mapped, url.origin).pathname) === normalizePath(url.pathname)) return;
      }
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  /* Per-page title/meta + scroll: top on page change, or to the
     in-page anchor when the URL carries one (e.g. /about#process). */
  useEffect(() => {
    applyMeta(route.path);
    const target = route.hash ? document.getElementById(route.hash.slice(1)) : null;
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [route]);

  /* Enquiry prefill from /contact?service=…&film=…&note=… */
  useEffect(() => {
    if (route.path !== '/contact') return;
    const params = new URLSearchParams(route.search);
    const serviceParam = params.get('service');
    const filmParam = params.get('film');
    const noteParam = params.get('note');
    if (!serviceParam && !filmParam && !noteParam) return;
    setForm((f) => {
      const next = { ...f };
      if (serviceParam) {
        const norm = (v: string) => v.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s*&\s*/g, ' ').replace(/\band\b/g, ' ').replace(/\s+/g, ' ').trim();
        const match = serviceOptions.find((opt) => norm(opt) === norm(serviceParam));
        if (match) next.service = match;
      }
      const film = filmParam
        ? films.find((x) => x.slug === filmParam || x.title.toLowerCase() === filmParam.toLowerCase())
        : undefined;
      const prefill = noteParam?.trim() || (film ? `We loved ${film.title}’s film.` : '');
      /* Never overwrite a note the visitor typed themselves; a previous
         film prefill may be replaced by a newer one. */
      if (prefill && (!f.note.trim() || /^We loved .*’s film\.$/.test(f.note.trim()))) {
        next.note = prefill;
      }
      return next;
    });
  }, [route.path, route.search]);

  /* GSAP motion (X-reference style): hero stagger, poster parallax,
     ScrollTrigger batch reveals for cards/sections, gallery stagger.
     Content is visible by default; gsap.from only, so no-JS / reduced
     motion / ?noanim never hides anything. Re-run per page. */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (new URLSearchParams(window.location.search).has('noanim')) return;
    const ctx = gsap.context(() => {
      /* Letter-by-letter (SplitText-style, hand-rolled): wrap every
         character of display headings in .char spans, preserving
         <em>/<br> structure. aria-label keeps the real text readable. */
      const splitLetters = (el: HTMLElement) => {
        if (el.dataset.split) return [] as HTMLElement[];
        el.dataset.split = '1';
        el.setAttribute('aria-label', (el.textContent || '').replace(/\s+/g, ' ').trim());
        const chars: HTMLElement[] = [];
        const walk = (node: Node) => {
          Array.from(node.childNodes).forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
              const frag = document.createDocumentFragment();
              (child.textContent || '').split('').forEach((ch) => {
                if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
                const s = document.createElement('span');
                s.className = 'char'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch;
                frag.appendChild(s); chars.push(s);
              });
              node.replaceChild(frag, child);
            } else if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName !== 'BR') {
              walk(child);
            }
          });
        };
        walk(el);
        return chars;
      };
      const letterIn = (el: HTMLElement, scroll: boolean, delay = 0) => {
        const chars = splitLetters(el);
        if (!chars.length) return;
        gsap.from(chars, {
          yPercent: 115, rotate: 5, opacity: 0, duration: 0.85,
          stagger: 0.022, ease: 'power4.out', delay,
          ...(scroll ? { scrollTrigger: { trigger: el, start: 'top 86%', once: true } } : {}),
        });
      };
      /* Hero: title letters rise one by one, rest staggers after */
      const heroDelay = document.querySelector('.loader') ? 1.6 : 0.1;
      gsap.utils.toArray<HTMLElement>('.poster-title').forEach((el) => letterIn(el, false, heroDelay));
      gsap.from('.poster-eyebrow', { y: 18, opacity: 0, letterSpacing: '.45em', duration: 1, ease: 'power3.out', delay: heroDelay });
      gsap.from('.poster-sub, .poster .cover-ctas, .poster-meta', {
        y: 30, opacity: 0, duration: 0.95, stagger: 0.14, ease: 'power3.out', delay: heroDelay + 0.45,
      });
      /* Hero photo stays put: no scale/parallax, so the crop and the
         bride's face never drift under the copy while scrolling. */
      /* All section/page headings: letter-by-letter on scroll into view */
      gsap.utils.toArray<HTMLElement>(
        '.chapter-head h2, .chapter-head h1, .faq-head h1, .faq-head h2, .about-copy h2, .enquire-copy h1, .cta-band h2, .film-detail h2, .form-title',
      ).forEach((el) => letterIn(el, true));
      /* Supporting text: soft rise */
      gsap.utils.toArray<HTMLElement>('.chapter-note, .folio, .poster-contents a').forEach((el, i) => {
        gsap.from(el, {
          y: 20, opacity: 0, duration: 0.8, delay: (i % 6) * 0.05, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        });
      });
      /* Section / card batch reveals */
      const batch = (sel: string, vars: gsap.TweenVars) => {
        gsap.utils.toArray<HTMLElement>(sel).forEach((el) => {
          gsap.from(el, {
            ...vars,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });
      };
      batch('.manifesto blockquote, .drop-cap, .combo-band, .services-note, .films-foot, .film-detail-grid > div, .other-film, .faq-list, .enquiry-form', { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out' });
      batch('.film-plate', { y: 56, opacity: 0, scale: 0.985, duration: 1, ease: 'power3.out' });
      batch('.index-row', { x: -34, opacity: 0, duration: 0.8, ease: 'power3.out' });
      batch('.process-grid li', { y: 42, opacity: 0, duration: 0.85, ease: 'power3.out' });
      batch('.contents-cell', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out' });
      batch('.masonry-card', { y: 44, opacity: 0, duration: 0.9, ease: 'power3.out' });
      /* Real frames: two infinite marquee rows drifting opposite ways.
         Each track holds two identical sets, so xPercent -50 loops
         seamlessly. Hover / touch / focus pauses; page scroll briefly
         speeds the drift (velocity), then it settles back. */
      const marqueeTweens: gsap.core.Tween[] = [];
      gsap.utils.toArray<HTMLElement>('.frames-row').forEach((row, r) => {
        const track = row.querySelector<HTMLElement>('.frames-track');
        if (!track) return;
        const reverse = r % 2 === 1;
        const tween = gsap.fromTo(track,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration: reverse ? 64 : 52, ease: 'none', repeat: -1 });
        marqueeTweens.push(tween);
        const pause = () => gsap.to(tween, { timeScale: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        const resume = () => gsap.to(tween, { timeScale: 1, duration: 0.8, ease: 'power2.out', overwrite: 'auto' });
        row.addEventListener('mouseenter', pause);
        row.addEventListener('mouseleave', resume);
        row.addEventListener('focusin', pause);
        row.addEventListener('focusout', resume);
        row.addEventListener('touchstart', pause, { passive: true });
        row.addEventListener('touchend', resume, { passive: true });
      });
      if (marqueeTweens.length) {
        ScrollTrigger.create({
          trigger: '.frames-marquee', start: 'top bottom', end: 'bottom top',
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(1, 3.2, 1 + Math.abs(self.getVelocity()) / 900);
            marqueeTweens.forEach((t) => {
              if (t.timeScale() > 0) gsap.to(t, { timeScale: boost, duration: 0.4, overwrite: 'auto',
                onComplete: () => { gsap.to(t, { timeScale: 1, duration: 1.2, ease: 'power2.out' }); } });
            });
          },
        });
        gsap.from('.frames-row', {
          y: 56, opacity: 0, duration: 1, stagger: 0.16, ease: 'power3.out',
          scrollTrigger: { trigger: '.frames-marquee', start: 'top 86%', once: true },
        });
      }
      /* Film / plate image parallax */
      gsap.utils.toArray<HTMLElement>('.film-frame img, .plate-mat img').forEach((img) => {
        gsap.fromTo(img, { yPercent: -3, scale: 1.08 }, {
          yPercent: 3, scale: 1.08, ease: 'none',
          scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      /* Ticker speeds with scroll direction feel via scrub x */
      gsap.to('.ticker-track', {
        xPercent: -12, ease: 'none',
        scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
      /* Hero slideshow: first frame settles in (crossfade is CSS) */
      gsap.fromTo('.poster-slides', { opacity: 0 },
        { opacity: 1, duration: 1.4, ease: 'power2.out' });
      /* Buttons: gentle lift on hover (desktop pointers only) */
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        gsap.utils.toArray<HTMLElement>('.btn, .poster-watch, .watch-link').forEach((el) => {
          el.addEventListener('mouseenter', () => gsap.to(el, { y: -3, duration: 0.35, ease: 'power3.out' }));
          el.addEventListener('mouseleave', () => gsap.to(el, { y: 0, duration: 0.45, ease: 'power3.out' }));
        });
      }
      /* Footer logo + colophon soft rise */
      batch('.footer-cta, .colophon-grid > *, .colophon-base', { y: 28, opacity: 0, duration: 0.85, ease: 'power3.out' });
    });
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => { window.clearTimeout(refresh); ctx.revert(); };
  }, [route.path]);

  /* Mobile sticky bar: after the cover / page head, hidden over
     the enquiry form and footer. */
  useEffect(() => {
    const onScroll = () => {
      const cover = document.getElementById('top');
      const enquire = document.getElementById('enquire');
      const footer = document.querySelector('footer');
      const pastCover = cover ? cover.getBoundingClientRect().bottom < 0 : window.scrollY > 480;
      const overEnquire = enquire ? enquire.getBoundingClientRect().top < window.innerHeight * 0.85 : false;
      const overFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
      setBarVisible(pastCover && !overEnquire && !overFooter);
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [route.path]);

  /* Menu overlay: Esc to close + scroll lock */
  useEffect(() => {
    if (!nav) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNav(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [nav]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSent(false);
    if (key === 'date' || key === 'city' || key === 'name' || key === 'whatsapp') {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  }

  function toggleFunction(fn: string) {
    setForm((f) => ({
      ...f,
      functions: f.functions.includes(fn) ? f.functions.filter((x) => x !== fn) : [...f.functions, fn],
    }));
    setSent(false);
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.date) next.date = 'Please choose your wedding date — a rough date is fine.';
    else if (form.date < today) next.date = 'That date has passed — please choose your wedding date.';
    if (form.city.trim().length < 2) next.city = 'Please add your venue or city.';
    if (form.name.trim().length < 2) next.name = 'Please tell us your name.';
    if (form.whatsapp.trim() && form.whatsapp.replace(/\D/g, '').length < 10) {
      next.whatsapp = 'That number looks incomplete — check it, or leave it blank.';
    }
    setErrors(next);
    const first = (['date', 'city', 'name', 'whatsapp'] as const).find((k) => next[k]);
    if (first) {
      const field = formRef.current?.elements.namedItem(first);
      if (field instanceof HTMLElement) { field.focus(); field.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return false;
    }
    return true;
  }

  function sendWhatsApp(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSent(true);
    window.open(`https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  function sendEmail() {
    if (!validate()) return;
    const subject = `Wedding enquiry — ${prettyDate}${form.city.trim() ? `, ${form.city.trim()}` : ''}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 2600);
  }

  const isActive = (href: string) => {
    const path = href.split('#')[0];
    return route.path === path || route.path.startsWith(path + '/');
  };

  function renderPage() {
    switch (route.path) {
      case '/':
        return (
          <>
            <Cover />
            <FilmsPreview />
            <GalleryPreview />
            <Ticker />
            <Manifesto />
            <ServicesSummary />
            <ProcessSection />
            <EnquiryCta />
          </>
        );
      case '/weddings':
        return <FilmsPage />;
      case '/gallery':
        return <GalleryPage />;
      case '/services':
        return <ServicesPage />;
      case '/about':
        return <AboutPage />;
      case '/faq':
        return (
          <>
            <FaqSection />
            <EnquiryCta heading={<>Still unsure? <em>Ask us.</em></>} />
          </>
        );
      case '/contact':
        return (
          <EnquirySection
            form={form} errors={errors} message={message} copied={copied}
            sent={sent} today={today} formRef={formRef} set={set}
            toggleFunction={toggleFunction} sendWhatsApp={sendWhatsApp}
            sendEmail={sendEmail} copyMessage={copyMessage}
          />
        );
      default: {
        const film = films.find((f) => route.path === `/weddings/${f.slug}`);
        return film ? <FilmPage film={film} /> : <NotFoundPage />;
      }
    }
  }

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      {loading && (
        <div className="loader" ref={loaderRef} aria-hidden="true">
          <img className="loader-logo" src={MEDIA + 'prk-logo.webp'} width="365" height="220" alt="" />
          <div className="loader-bar"><span /></div>
          <p className="loader-tag">Filmed with feeling</p>
        </div>
      )}

      {/* ——— Ink folio masthead ——— */}
      <header className={`masthead${scrolled ? ' is-scrolled' : ''}`}>
        <div className="shell masthead-inner">
          <a href="/" className="brand" aria-label="PRK Visuals — home">
            <img src={MEDIA + 'prk-logo.webp'} width="365" height="220" alt="PRK Visuals" />
          </a>
          <nav className="masthead-nav" aria-label="Chapters">
            {chapters.map((c) => (
              <a key={c.href} href={c.href} className={isActive(c.href) ? 'is-active' : undefined} aria-current={isActive(c.href) ? 'page' : undefined}>
                <span className="nav-num">{c.n}</span> {c.label}
              </a>
            ))}
          </nav>
          <div className="masthead-actions">
            <a className="masthead-phone" href={`tel:${phone}`}>{phoneDisplay}</a>
            <a href="/contact" className={`btn btn-paper btn-small${route.path === '/contact' ? ' is-active' : ''}`} aria-current={route.path === '/contact' ? 'page' : undefined}>Check your date</a>
            <button
              type="button"
              className="menu-button"
              aria-expanded={nav}
              aria-controls="menu-overlay"
              aria-label={nav ? 'Close menu' : 'Open menu'}
              onClick={() => setNav(!nav)}
            >
              {nav ? <X size={20} /> : <Menu size={20} />}
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen ink menu (mobile) */}
      <div id="menu-overlay" className={`menu-overlay${nav ? ' is-open' : ''}`} aria-hidden={!nav}>
        <nav aria-label="Menu">
          <p className="folio-label aqua">Contents — Issue No. 01</p>
          {contents.map((c, i) => (
            <a
              key={c.href} href={c.href}
              className={isActive(c.href) ? 'is-active' : undefined}
              aria-current={isActive(c.href) ? 'page' : undefined}
              style={{ transitionDelay: nav ? `${80 + i * 60}ms` : '0ms' }}
              onClick={() => setNav(false)} tabIndex={nav ? 0 : -1}
            >
              <span className="menu-num">{c.n}</span>
              <span className="menu-label">{c.label}</span>
              <Chevron size={14} />
            </a>
          ))}
          <div className="menu-contact">
            <a href={`tel:${phone}`} tabIndex={nav ? 0 : -1}><Phone size={16} /> {phoneDisplay}</a>
            <a href={`mailto:${email}`} tabIndex={nav ? 0 : -1}><Mail size={16} /> {email}</a>
            <a href={channel} target="_blank" rel="noreferrer" tabIndex={nav ? 0 : -1}><SquarePlay size={16} /> YouTube — @prkvisuals</a>
          </div>
        </nav>
      </div>

      <main id="main" tabIndex={-1}>
        {renderPage()}
      </main>

      {/* ——— Footer ——— */}
      <footer className="colophon">
        <div className="shell">
          <div className="footer-cta">
            <div>
              <p className="folio-label aqua">Your wedding, our lens</p>
              <p className="footer-cta-title">Filmed with <em>feeling.</em></p>
              <p className="footer-cta-copy">Tell us your date — we’ll check if we’re free to film it.</p>
            </div>
            <div className="footer-cta-actions">
              <a href="/contact" className="btn footer-btn-primary">Check your date <ArrowRight size={16} /></a>
              <a href={`https://wa.me/${phone.slice(1)}`} target="_blank" rel="noreferrer" className="btn footer-btn-ghost">
                <MessageCircle size={16} /> WhatsApp us
              </a>
            </div>
          </div>

          <div className="colophon-grid">
            <div className="footer-brand">
              <a href="/" aria-label="PRK Visuals — home">
                <img src={MEDIA + 'prk-logo.webp'} width="365" height="220" alt="PRK Visuals" />
              </a>
              <p className="colophon-text">
                Wedding films &amp; photography — the vows, the voices, and the
                moments you were too busy living to notice.
              </p>
              <a className="footer-youtube" href={channel} target="_blank" rel="noreferrer">
                <SquarePlay size={17} /> YouTube — @prkvisuals
              </a>
              <a className="footer-youtube" href={instagram} target="_blank" rel="noreferrer">
                <Camera size={17} /> Instagram — @prk_visuals
              </a>
            </div>

            <nav aria-label="Explore">
              <p className="folio-label aqua">Explore</p>
              {contents.map((c) => (
                <a key={c.href} href={c.href} aria-current={isActive(c.href) ? 'page' : undefined}>
                  <span>{c.n}</span> {c.label}
                </a>
              ))}
            </nav>

            <div>
              <p className="folio-label aqua">Contact</p>
              <a href={`tel:${phone}`}><Phone size={15} /> {phoneDisplay}</a>
              <a href={`mailto:${email}`}><Mail size={15} /> {email}</a>
              <a href={`https://wa.me/${phone.slice(1)}`} target="_blank" rel="noreferrer">
                <MessageCircle size={15} /> WhatsApp
              </a>
              <a href={instagram} target="_blank" rel="noreferrer">
                <Camera size={15} /> Instagram — @prk_visuals
              </a>
              <a href={locationUrl} target="_blank" rel="noreferrer">
                <MapPin size={15} /> {locationLabel}
              </a>
              <span className="colophon-domain">prkvisuals.com</span>
            </div>

            <div className="footer-services">
              <p className="folio-label aqua">Services</p>
              {services.map((s) => (
                <a key={s.n} href="/services"><span>{s.n}</span> {s.title}</a>
              ))}
              <a href="/contact"><span>04</span> Check your date</a>
            </div>
          </div>

          <div className="colophon-base">
            <p>© {new Date().getFullYear()} PRK Visuals · All rights reserved</p>
            <p className="footer-credit">Website by <strong>StaffArc</strong></p>
            <button type="button" className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Back to top <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </footer>

      {/* ——— Mobile sticky contact bar ——— */}
      <nav className={`sticky-bar${barVisible && !nav ? ' is-visible' : ''}`} aria-label="Quick contact" aria-hidden={!(barVisible && !nav)}>
        <a href={`https://wa.me/${phone.slice(1)}`} target="_blank" rel="noreferrer" tabIndex={barVisible && !nav ? 0 : -1}>
          <MessageCircle size={17} /> WhatsApp
        </a>
        <a href="/contact" className="sticky-primary" tabIndex={barVisible && !nav ? 0 : -1}>
          Check your date <ArrowRight size={15} />
        </a>
      </nav>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
