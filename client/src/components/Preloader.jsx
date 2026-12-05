import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ease } from '../lib/utils.js';
import { lockScroll } from './SmoothScroll.jsx';

const WORD = 'Off Beat';

export default function Preloader({ onDone }) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    lockScroll(true);
    const t = setTimeout(() => {
      lockScroll(false);
      done.current();
    }, 2300);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="preloader"
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div className="preloader-inner" exit={{ y: -60, opacity: 0 }} transition={{ duration: 0.8, ease }}>
        <motion.img
          src="/brand/logo-mark-light.png"
          alt=""
          initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, ease }}
        />
        <div className="preloader-word" aria-label="Off Beat Travellers">
          {WORD.split('').map((ch, i) => (
            <motion.span
              key={i}
              style={{ display: 'inline-block', whiteSpace: 'pre' }}
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.05 }}
            >
              {ch}
            </motion.span>
          ))}
        </div>
        <div className="preloader-bar">
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }} />
        </div>
      </motion.div>
    </motion.div>
  );
}
