import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useApp } from '../lib/context.js';
import { SplitText } from './Motion.jsx';
import { ease } from '../lib/utils.js';

/** Split hero for inner pages: title on the left, framed photograph on the right. */
export default function PageHero({ image, eyebrow, title, text, crumbs, arch = true, children }) {
  const { ready } = useApp();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const show = (d = 0) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: ready ? 1 : 0, y: ready ? 0 : 24 },
    transition: { duration: 1, ease, delay: d },
  });

  return (
    <section ref={ref} className="page-hero">
      <div className="container page-hero-grid">
        <motion.div style={{ y: textY }}>
          {crumbs && (
            <motion.nav className="crumbs" aria-label="Breadcrumb" {...show(0.35)}>
              {crumbs.map((c, i) => (
                <span key={i} style={{ display: 'contents' }}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
                </span>
              ))}
            </motion.nav>
          )}
          {eyebrow && (
            <motion.div className="eyebrow" style={{ marginTop: crumbs ? '1.6rem' : 0 }} {...show(0.4)}>
              {eyebrow}
            </motion.div>
          )}
          <SplitText as="h1" text={title} play={ready} delay={0.5} stagger={0.07} />
          {text && <motion.p {...show(0.9)}>{text}</motion.p>}
          {children && <motion.div className="page-hero-extra" {...show(1.05)}>{children}</motion.div>}
        </motion.div>

        {image && (
          <motion.div
            className={`page-hero-frame ${arch ? '' : 'rect'}`}
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
            transition={{ duration: 1.5, ease: [0.76, 0, 0.24, 1], delay: 0.3 }}
          >
            <motion.div style={{ y }}>
              <motion.img
                src={image}
                alt=""
                initial={{ scale: 1.35 }}
                animate={{ scale: ready ? 1 : 1.35 }}
                transition={{ duration: 2.2, ease, delay: 0.3 }}
              />
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
