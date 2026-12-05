import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useApp } from '../lib/context.js';
import { site, whatsappLink } from '../config/site.js';
import { ease, pad } from '../lib/utils.js';
import { lockScroll } from './SmoothScroll.jsx';

export const links = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/tours', label: 'Tours' },
  { to: '/about', label: 'About' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export function Brand({ light }) {
  return (
    <Link to="/" className="brand" aria-label="Off-Beat Travellers, home">
      <span className="brand-mark">
        <img src="/brand/logo-mark-light.png" alt="" style={{ opacity: light ? 1 : 0 }} />
        <img src="/brand/logo-mark.png" alt="" style={{ opacity: light ? 0 : 1 }} />
      </span>
      <span className="brand-text">
        <strong>OFF BEAT</strong>
        <small>TRAVELLERS</small>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { navTheme, ready } = useApp();
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 60);
    setHidden(y > 400 && y > prev && !open);
  });

  // Close the menu and reset nav state on navigation.
  useEffect(() => {
    setOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    lockScroll(open);
  }, [open]);

  const light = open || (!solid && navTheme === 'dark');
  const cls = ['nav', solid && !open ? 'solid' : '', !light ? 'on-light' : ''].join(' ');

  return (
    <>
      <motion.header
        className={cls}
        initial={{ y: -100 }}
        animate={{ y: !ready || hidden ? -110 : 0 }}
        transition={{ duration: 0.8, ease, delay: ready && !hidden ? 0.2 : 0 }}
        style={{ zIndex: open ? 101 : 100 }}
      >
        <div className="container nav-inner">
          <Brand light={light} />
          <nav className="nav-links" aria-label="Main">
            {links.slice(1).map((l) => (
              <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
            ))}
          </nav>
          <Link to="/contact" className={`btn nav-cta ${light ? 'light' : ''}`}>Plan a trip</Link>
          <button
            className={`menu-btn ${open ? 'open' : ''}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <span /><span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile">
              {links.map((l, i) => (
                <div className="mask" key={l.to}>
                  <motion.span
                    style={{ display: 'block' }}
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%' }}
                    transition={{ duration: 0.8, ease, delay: 0.25 + i * 0.06 }}
                  >
                    <NavLink to={l.to} end={l.to === '/'} className="big">
                      <small>{pad(i + 1)}</small>
                      {l.label}
                    </NavLink>
                  </motion.span>
                </div>
              ))}
            </nav>
            <motion.div className="mobile-menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.6 }}>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp · {site.phone}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
