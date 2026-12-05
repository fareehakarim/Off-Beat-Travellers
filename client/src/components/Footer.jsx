import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { site, whatsappLink } from '../config/site.js';
import { apiPost } from '../lib/api.js';
import { Brand } from './Navbar.jsx';
import { Instagram, Facebook, TikTok, WhatsApp } from './Icons.jsx';
import { ease } from '../lib/utils.js';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle', msg: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'loading', msg: '' });
    try {
      const res = await apiPost('/subscribers', { email });
      setState({ status: 'done', msg: res.alreadySubscribed ? 'You are already on the list. Thank you!' : 'Thank you! Seasonal notes are on their way.' });
      setEmail('');
    } catch (err) {
      setState({ status: 'error', msg: err.message });
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="newsletter">
        <label htmlFor="nl-email" className="sr-only">E-mail address</label>
        <input id="nl-email" type="email" placeholder="Your e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit" disabled={state.status === 'loading'}>{state.status === 'loading' ? '…' : 'Join'}</button>
      </div>
      <p className="newsletter-msg" role="status" style={{ color: state.status === 'error' ? '#e39a83' : undefined }}>{state.msg}</p>
    </form>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Brand light />
            <p className="footer-about">
              A guide-led travel agency from Gilgit-Baltistan, run by {site.owner}. Every corner of the north, off the beaten path.
            </p>
            <div className="socials">
              <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
              <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
              <a href={site.social.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><TikTok /></a>
              <a href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsApp /></a>
            </div>
          </div>
          <div>
            <h5>Explore</h5>
            <ul>
              <li><Link to="/destinations">Destinations</Link></li>
              <li><Link to="/tours">Tours</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/about">About Afaq</Link></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></li>
              <li>{site.base}</li>
            </ul>
          </div>
          <div>
            <h5>Seasonal notes</h5>
            <p style={{ fontSize: '0.95rem', margin: '0 0 0.6rem' }}>What's open, what's golden, what's coming next. A few e-mails a year.</p>
            <Newsletter />
          </div>
        </div>
        <motion.div
          className="footer-word"
          initial={{ y: '40%', opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease }}
          aria-hidden="true"
        >
          Off the <em>beaten</em> path
        </motion.div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <span>Gilgit · Hunza · Nagar · Skardu · Astore</span>
        </div>
      </div>
    </footer>
  );
}
