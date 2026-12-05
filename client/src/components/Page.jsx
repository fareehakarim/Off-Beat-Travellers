import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../lib/context.js';
import Footer from './Footer.jsx';

const curtainEase = [0.76, 0, 0.24, 1];

/** Wraps every page: sets the document title, nav colour and plays the curtain transition. */
export default function Page({ title, navTheme = 'light', children }) {
  const { setNavTheme } = useApp();

  useEffect(() => {
    document.title = title ? `${title} · Off-Beat Travellers` : 'Off-Beat Travellers · Guided journeys across Gilgit-Baltistan';
  }, [title]);

  useEffect(() => setNavTheme(navTheme), [navTheme, setNavTheme]);

  return (
    <>
      {/* Curtain that covers the old page on exit */}
      <motion.div
        className="curtain"
        style={{ originY: 1 }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease: curtainEase }}
        aria-hidden="true"
      />
      {/* Curtain that lifts off the new page on enter */}
      <motion.div
        className="curtain"
        style={{ originY: 0 }}
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 0 }}
        transition={{ duration: 0.8, ease: curtainEase, delay: 0.1 }}
        aria-hidden="true"
      >
        <motion.img
          src="/brand/logo-mark-light.png"
          alt=""
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.main>
      <Footer />
    </>
  );
}
