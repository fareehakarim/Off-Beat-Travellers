import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { site, whatsappLink } from '../config/site.js';
import { img, ease } from '../lib/utils.js';
import { Reveal, Stagger, RevealItem } from '../components/Motion.jsx';
import { EnquiryForm, ContactForm } from '../components/Forms.jsx';

const TABS = [
  { id: 'trip', label: 'Plan a trip' },
  { id: 'message', label: 'General question' },
];

export default function Contact() {
  const [params] = useSearchParams();
  const about = params.get('about');
  const [tab, setTab] = useState('trip');

  return (
    <Page title="Contact">
      <PageHero
        image={img('baltit-fort')}
        eyebrow="Get in touch"
        title="Tell us where you *want to go*"
        text="Send an enquiry, message on WhatsApp or write an e-mail. Afaq replies to every message personally."
      />
      <section className="section">
        <div className="container contact-grid">
          <div>
            <Reveal><span className="eyebrow">Contact</span></Reveal>
            <Reveal delay={0.1}><h2 style={{ marginTop: '1.2rem', fontSize: 'clamp(2.2rem, 4vw, 3.4rem)' }}>Say hello</h2></Reveal>
            <Stagger as="ul" className="contact-list" stagger={0.08}>
              <RevealItem as="li" y={16}><small>WhatsApp</small><a href={whatsappLink()} target="_blank" rel="noreferrer">{site.phone}</a></RevealItem>
              <RevealItem as="li" y={16}><small>E-mail</small><a href={`mailto:${site.email}`}>{site.email}</a></RevealItem>
              <RevealItem as="li" y={16}><small>Based in</small><span>{site.base}</span></RevealItem>
              <RevealItem as="li" y={16}><small>Your guide</small><span>{site.owner}</span></RevealItem>
            </Stagger>
          </div>
          <Reveal delay={0.15}>
            <div className="chips" role="tablist" aria-label="Enquiry type" style={{ marginBottom: '3rem' }}>
              {TABS.map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} className={`chip ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                  {tab === t.id && <motion.span layoutId="tab-bg" className="chip-bg" transition={{ duration: 0.5, ease }} />}
                  {t.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
                {tab === 'trip' ? <EnquiryForm message={about ? `I'd like to visit ${about}.` : ''} /> : <ContactForm />}
              </motion.div>
            </AnimatePresence>
          </Reveal>
        </div>
      </section>
    </Page>
  );
}
