import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import Page from '../components/Page.jsx';
import { useApp } from '../lib/context.js';
import { useApi } from '../lib/api.js';
import { site } from '../config/site.js';
import { img, pad, ease, MONTHS, gallery } from '../lib/utils.js';
import { Reveal, SplitText, Stagger, RevealItem, ImageReveal, Counter, Img } from '../components/Motion.jsx';
import { TourCard } from '../components/Cards.jsx';
import Marquee from '../components/Marquee.jsx';
import Lightbox from '../components/Lightbox.jsx';
import Contours from '../components/Contours.jsx';
import { Arrow, Peak } from '../components/Icons.jsx';

const SLIDES = [
  { src: 'karimabad-ultar', caption: 'Karimabad, Hunza' },
  { src: 'hussaini-bridge', caption: 'Hussaini, Gojal' },
  { src: 'fairy-meadows', caption: 'Fairy Meadows, Diamer' },
  { src: 'shangrila', caption: 'Shangrila, Skardu' },
  { src: 'poplar-lane', caption: 'Autumn in Hunza' },
];
const SLIDE_MS = 6000;

/* ── Hero ──────────────────────────────────────────────────────────────── */
function Hero() {
  const { ready } = useApp();
  const [index, setIndex] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const archY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, ready]);

  // Warm the browser cache so slide changes never flash.
  useEffect(() => {
    SLIDES.forEach((s) => { new Image().src = img(s.src); });
  }, []);

  const show = (delay) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: ready ? 1 : 0, y: ready ? 0 : 30 },
    transition: { duration: 1.1, ease, delay },
  });

  return (
    <section className="hero" ref={ref}>
      <div className="hero-bg"><Contours seed="gilgit-baltistan" /></div>
      <div className="container hero-grid">
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.div className="eyebrow" {...show(0.3)}>Gilgit-Baltistan · Pakistan</motion.div>
          <SplitText as="h1" text="Travel the north, off the *beaten* path" play={ready} delay={0.45} stagger={0.08} />
          <motion.p className="hero-sub" {...show(1)}>
            Guided journeys through Hunza, Nagar, Skardu and the shadow of Nanga Parbat, led on every trip by {site.owner}.
          </motion.p>
          <motion.div className="hero-actions" {...show(1.15)}>
            <Link to="/tours" className="btn gold">Explore journeys <Arrow /></Link>
            <Link to="/destinations" className="btn light">All destinations</Link>
          </motion.div>
        </motion.div>

        <motion.div className="hero-arch" style={{ y: archY }}>
          <motion.div
            className="hero-arch-outline"
            initial={{ opacity: 0, x: 22, y: -22 }}
            animate={{ opacity: ready ? 1 : 0, x: ready ? 0 : 22, y: ready ? 0 : -22 }}
            transition={{ duration: 1.6, ease, delay: 1 }}
          />
          <motion.div
            className="hero-arch-frame"
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
            transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={SLIDES[index].src}
                className="hero-slide"
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.4, ease }, scale: { duration: SLIDE_MS / 1000 + 1.5, ease: 'linear' } }}
              >
                <img src={img(SLIDES[index].src)} alt={SLIDES[index].caption} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <motion.div
            className="hero-badge"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: ready ? 1 : 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 1.4 }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 140 140" className="spin">
              <defs>
                <path id="badge-circle" d="M70,70 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0" />
              </defs>
              <text><textPath href="#badge-circle" textLength="346" lengthAdjust="spacing">Off Beat Travellers · Gilgit-Baltistan ·</textPath></text>
            </svg>
            <span className="hero-badge-core"><Peak size={22} /></span>
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.span
              key={index}
              className="hero-slide-caption"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: ready ? 1 : 0, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.6, ease }}
            >
              {SLIDES[index].caption}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      <motion.div className="hero-meta" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ delay: 1.6, duration: 1 }}>
        <div className="container hero-meta-inner">
          <div className="hero-caption">
            <span>{pad(index + 1)} / {pad(SLIDES.length)}</span>
            <div className="hero-dots">
              {SLIDES.map((s, i) => (
                <button key={s.src} onClick={() => setIndex(i)} aria-label={`Show ${s.caption}`}>
                  <motion.span
                    key={i === index ? `on-${index}` : 'off'}
                    initial={{ scaleX: i < index ? 1 : 0 }}
                    animate={{ scaleX: i === index ? 1 : i < index ? 1 : 0 }}
                    transition={{ duration: i === index ? SLIDE_MS / 1000 : 0.3, ease: 'linear' }}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="scroll-cue">
            <span>Scroll</span>
            <span className="scroll-cue-line" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ── Intro: words light up as you scroll ───────────────────────────────── */
const STATEMENT =
  'We are a guide-led agency born in Gilgit-Baltistan. No crowded buses, no rushed checklists: just the roads, valleys and people of the north, seen slowly and properly.';

function Word({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span className="w" style={{ opacity }}>{word}</motion.span>;
}

function Intro({ regions, destinations }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = STATEMENT.split(' ');
  return (
    <section className="section">
      <div className="container">
        <Reveal><span className="eyebrow">Who we are</span></Reveal>
        <p className="statement" ref={ref} aria-label={STATEMENT}>
          {words.map((w, i) => (
            <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
          ))}
        </p>
        <div className="intro-grid">
          <div className="stats">
            <div className="stat"><strong><Counter to={destinations || 32} /></strong><span>Destinations</span></div>
            <div className="stat"><strong><Counter to={regions || 5} /></strong><span>Regions</span></div>
            <div className="stat"><strong><Counter to={1} duration={1} /></strong><span>Guide, every trip</span></div>
          </div>
          <Reveal delay={0.2}>
            <p className="muted" style={{ margin: '0 0 1.6rem' }}>
              From the forts of Karimabad to the foot of K2, every journey is planned and guided by {site.owner} himself, with the seasons, the roads and your pace in mind.
            </p>
            <Link to="/about" className="link">Meet your guide <Arrow /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Regions: list with an image that follows the cursor ───────────────── */
function Regions({ regions }) {
  const [active, setActive] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 20, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 150, damping: 20, mass: 0.5 });

  const move = (e) => {
    x.set(e.clientX - 150);
    y.set(e.clientY - 200);
  };

  return (
    <section className="section dark" onMouseMove={move}>
      <div className="container">
        <div className="section-head">
          <div>
            <Reveal><span className="eyebrow">Five regions</span></Reveal>
            <SplitText text="One *extraordinary* corner of the world" />
          </div>
          <Reveal delay={0.2}>
            <p style={{ color: 'rgba(250,248,244,.7)' }}>From heritage valleys to 8,000 m giants, every region of Gilgit-Baltistan, with someone who knows the way.</p>
          </Reveal>
        </div>
        <Stagger className="regions" stagger={0.1}>
          {regions?.map((r, i) => (
            <RevealItem key={r.slug}>
              <Link
                to={`/destinations?region=${r.slug}`}
                className="region-row"
                onMouseEnter={() => setActive(r)}
                onMouseLeave={() => setActive(null)}
              >
                <span className="num">{pad(i + 1)}</span>
                <h3>{r.name}</h3>
                <span className="tag"><b>{r.tagline}</b>{r.count} destinations</span>
              </Link>
            </RevealItem>
          ))}
        </Stagger>
      </div>
      <motion.div className="region-float" style={{ x: sx, y: sy }} aria-hidden="true">
        <AnimatePresence>
          {active && (
            <motion.img
              key={active.slug}
              src={img(active.image, true)}
              alt=""
              initial={{ opacity: 0, scale: 1.2, clipPath: 'inset(100% 0 0 0)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0 0 0)' }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.7, ease }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ── Featured tours ────────────────────────────────────────────────────── */
function FeaturedTours({ tours }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <Reveal><span className="eyebrow">Signature journeys</span></Reveal>
            <SplitText text="Journeys, *not* itineraries" />
          </div>
          <Reveal delay={0.2}><Link to="/tours" className="link">View all tours <Arrow /></Link></Reveal>
        </div>
        <Stagger className="grid cols-3">
          {tours?.slice(0, 3).map((t) => (
            <RevealItem key={t.slug}><TourCard t={t} /></RevealItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ── Parallax quote band ───────────────────────────────────────────────── */
function Band() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  return (
    <section className="band" ref={ref}>
      <motion.div className="band-media" style={{ y }}>
        <img src={img('fairy-meadows')} alt="" loading="lazy" />
      </motion.div>
      <blockquote>
        <Reveal><cite>Fairy Meadows · Nanga Parbat, 8,126 m</cite></Reveal>
        <SplitText as="p" text="Some mountains you *see.* Some you never forget." stagger={0.07} />
        <Reveal delay={0.3}><Link to="/tours/fairy-meadows-nanga-parbat" className="btn light">See the journey <Arrow /></Link></Reveal>
      </blockquote>
    </section>
  );
}

/* ── What's open right now ─────────────────────────────────────────────── */
function Season({ season, total }) {
  if (!season) return null;
  const month = MONTHS[season.month - 1];
  const winter = [12, 1, 2, 3].includes(season.month);
  return (
    <section className="section cream">
      <div className="container season-grid">
        <div>
          <Reveal><span className="eyebrow">Right now in Gilgit-Baltistan</span></Reveal>
          <Reveal delay={0.1}><div className="season-month">{month}</div></Reveal>
          <Reveal delay={0.2}>
            <div className="season-count">
              <strong><Counter to={season.open} /></strong>
              <span className="muted">of {total} destinations are open this month</span>
            </div>
          </Reveal>
          {winter && (
            <Reveal delay={0.3}>
              <p className="season-note">
                It's winter in the north. High passes and plateaus like Khunjerab, Deosai, Fairy Meadows and Naltar's lakes are snowbound, while Central and Upper Hunza stay open, quiet and beautiful.
              </p>
            </Reveal>
          )}
          <Reveal delay={0.4}>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1.6rem', flexWrap: 'wrap' }}>
              <Link to="/destinations?open=now" className="link">Everything open now <Arrow /></Link>
              {season.tours[0] && <Link to={`/tours/${season.tours[0].slug}`} className="link">{season.tours[0].title} <Arrow /></Link>}
            </div>
          </Reveal>
        </div>
        <div>
          <Reveal><h4 style={{ marginBottom: '1.4rem', fontStyle: 'italic' }}>At their best this month</h4></Reveal>
          <Stagger as="ul" className="season-list" stagger={0.08}>
            {season.best.map((d) => (
              <RevealItem as="li" key={d.slug} y={20}>
                <Link to={`/destinations/${d.slug}`}>
                  <span className="name">{d.name}</span>
                  <span className="where">{d.regionName}</span>
                </Link>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/* ── Guide ─────────────────────────────────────────────────────────────── */
function Guide() {
  return (
    <section className="section">
      <div className="container split">
        <div className="split-media inset-left">
          <ImageReveal className="main" src={img('afaq-jeep')} alt={`${site.owner}, founder and guide, with his 4x4`} parallax />
          <ImageReveal className="inset" src={img('autumn-garden', true)} alt="An autumn garden in Hunza" delay={0.3} />
        </div>
        <div className="split-text">
          <Reveal><span className="eyebrow">Your guide</span></Reveal>
          <SplitText text={`Travel with *${site.owner.split(' ')[0]}*`} />
          <Reveal delay={0.15}>
            <p className="lead">
              Off-Beat Travellers is run by {site.owner}, who plans and guides every journey himself, from the first message to the last cup of tea.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="muted">
              That means honest advice on when to go and where the roads are open, small groups that move at a human pace, and a guide who knows which viewpoint catches the first light and which kitchen makes the best chapshuro.
            </p>
          </Reveal>
          <Reveal delay={0.35}>
            <div className="signature">— {site.owner}</div>
            <Link to="/about" className="btn">Our story <Arrow /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Gallery strip ─────────────────────────────────────────────────────── */
function GalleryStrip() {
  const [open, setOpen] = useState(null);
  const items = gallery.slice(0, 5);
  return (
    <section className="section tight" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <Reveal><span className="eyebrow">From the road</span></Reveal>
            <SplitText text="Seen on our *journeys*" />
          </div>
          <Reveal delay={0.2}><Link to="/gallery" className="link">Full gallery <Arrow /></Link></Reveal>
        </div>
        <Stagger className="gallery-strip" stagger={0.1}>
          {items.map((g, i) => (
            <RevealItem as="figure" key={g.src} onClick={() => setOpen(i)}>
              <Img src={img(g.src, true)} alt={g.caption} />
            </RevealItem>
          ))}
        </Stagger>
      </div>
      <Lightbox items={items} index={open} onChange={setOpen} />
    </section>
  );
}

/* ── Closing CTA ───────────────────────────────────────────────────────── */
export function CTA() {
  return (
    <section className="cta">
      <img className="cta-logo" src="/brand/logo-mark-light.png" alt="" aria-hidden="true" />
      <div className="container">
        <Reveal><span className="eyebrow center">Your journey starts here</span></Reveal>
        <SplitText text="Let's plan your trip to the *north*" />
        <Reveal delay={0.3}>
          <div className="actions">
            <Link to="/contact" className="btn gold">Plan a trip <Arrow /></Link>
            <Link to="/tours" className="btn light">Browse tours</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: regions } = useApi('/regions');
  const { data: tours } = useApi('/tours?featured=true');
  const { data: season } = useApi('/season');
  const total = regions?.reduce((n, r) => n + r.count, 0);

  return (
    <Page navTheme="dark">
      <Hero />
      <Intro regions={regions?.length} destinations={total} />
      <Regions regions={regions} />
      <FeaturedTours tours={tours} />
      <Marquee items={['Hunza', 'Skardu', 'Fairy Meadows', 'Attabad', 'Deosai', 'Passu', 'Nagar', 'Shigar', 'Naltar', 'Khunjerab']} />
      <Band />
      <Season season={season} total={total} />
      <Guide />
      <GalleryStrip />
      <CTA />
    </Page>
  );
}
