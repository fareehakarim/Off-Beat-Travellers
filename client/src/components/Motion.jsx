import { useRef, useEffect, useState } from 'react';
import { motion, useInView, useScroll, useTransform, animate } from 'framer-motion';
import { ease } from '../lib/utils.js';

/** Fade + rise into view once. */
export function Reveal({ children, delay = 0, y = 40, as = 'div', className, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.1, ease, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Staggered children reveal. Wrap items in <RevealItem>. */
export function Stagger({ children, className, stagger = 0.12, delay = 0, as = 'div' }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </Tag>
  );
}

export function RevealItem({ children, className, y = 50, as = 'div', ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: 1.1, ease } } }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Text that slides up word by word from behind a mask.
 * `play` lets a parent control timing (e.g. wait for the preloader); otherwise it plays in view.
 * Use *asterisks* to italicise words, e.g. "Off the *beaten* path".
 */
export function SplitText({ text, as = 'h2', className, delay = 0, stagger = 0.06, play }) {
  const Tag = motion[as];
  const words = text.split(' ');
  const controlled = play !== undefined;
  return (
    <Tag
      className={className}
      aria-label={text.replaceAll('*', '')}
      initial="hidden"
      {...(controlled ? { animate: play ? 'show' : 'hidden' } : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } })}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {words.map((word, i) => {
        const italic = word.startsWith('*') && word.endsWith('*');
        const clean = word.replaceAll('*', '');
        return (
          <span className="mask" key={i} aria-hidden="true">
            <motion.span variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 1.1, ease } } }}>
              {italic ? <em>{clean}</em> : clean}
              {i < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Image revealed by an upward clip with a gentle zoom-out (and optional scroll parallax). */
export function ImageReveal({ src, alt = '', className, style, delay = 0, parallax = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Image is 120% tall (10% overscan each side); ±6% of its height stays within that overscan.
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  return (
    <motion.div
      ref={ref}
      className={`img-reveal ${className || ''}`}
      style={style}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.4, ease, delay }}
    >
      <motion.div style={{ position: 'absolute', left: 0, right: 0, top: parallax ? '-10%' : 0, height: parallax ? '120%' : '100%', y: parallax ? y : 0 }}>
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          initial={{ scale: 1.3 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease, delay }}
        />
      </motion.div>
    </motion.div>
  );
}

/** Element that drifts relative to scroll for depth. */
export function Parallax({ children, speed = 15, className, style }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${speed}%`, `${speed}%`]);
  return (
    <motion.div ref={ref} className={className} style={{ ...style, y }}>
      {children}
    </motion.div>
  );
}

/** Number that counts up when it scrolls into view. */
export function Counter({ to, duration = 2 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, { duration, ease, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to, duration]);
  return <span ref={ref}>{value}</span>;
}

/** Image that fades in once loaded. */
export function Img({ className = '', ...props }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      loading="lazy"
      decoding="async"
      {...props}
      className={`img-fade ${loaded ? 'loaded' : ''} ${className}`}
      onLoad={() => setLoaded(true)}
      ref={(el) => { if (el?.complete && el.naturalWidth && !loaded) setLoaded(true); }}
    />
  );
}
