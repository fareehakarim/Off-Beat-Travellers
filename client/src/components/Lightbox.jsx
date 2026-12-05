import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { img, pad, ease } from '../lib/utils.js';
import { Close, ChevronLeft, ChevronRight } from './Icons.jsx';
import { lockScroll } from './SmoothScroll.jsx';

export default function Lightbox({ items, index, onChange }) {
  const open = index !== null && index !== undefined;
  const item = open ? items[index] : null;

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowRight') onChange((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
    };
  }, [open, index, items.length, onChange]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={item.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => onChange(null)}
        >
          <AnimatePresence mode="wait">
            <motion.figure
              key={item.src}
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.6, ease }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={img(item.src)} alt={item.caption} />
              <figcaption>{item.caption}</figcaption>
            </motion.figure>
          </AnimatePresence>
          <button className="lightbox-btn lightbox-close" onClick={() => onChange(null)} aria-label="Close"><Close /></button>
          <button className="lightbox-btn lightbox-prev" onClick={(e) => { e.stopPropagation(); onChange((index - 1 + items.length) % items.length); }} aria-label="Previous photo"><ChevronLeft /></button>
          <button className="lightbox-btn lightbox-next" onClick={(e) => { e.stopPropagation(); onChange((index + 1) % items.length); }} aria-label="Next photo"><ChevronRight /></button>
          <span className="lightbox-count">{pad(index + 1)} / {pad(items.length)}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
