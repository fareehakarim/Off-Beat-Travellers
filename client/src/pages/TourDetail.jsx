import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { useApi } from '../lib/api.js';
import { img, pad } from '../lib/utils.js';
import { site, whatsappLink } from '../config/site.js';
import { Reveal, Stagger, RevealItem, SplitText } from '../components/Motion.jsx';
import { EnquiryForm } from '../components/Forms.jsx';
import { Arrow, WhatsApp } from '../components/Icons.jsx';
import { scrollToEl } from '../components/SmoothScroll.jsx';
import NotFound from './NotFound.jsx';

function Itinerary({ days }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <div className="itinerary" ref={ref}>
      <motion.div className="itinerary-line" style={{ scaleY, height: 'calc(100% - 1rem)' }} />
      {days.map((d, i) => (
        <Reveal className="day" key={i} y={30}>
          <span className="day-num">{i + 1}</span>
          <div>
            <small>Day {pad(i + 1)}</small>
            <h4>{d.title}</h4>
            <p>{d.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export default function TourDetail() {
  const { slug } = useParams();
  const { data: t, error, loading } = useApi(`/tours/${slug}`);
  const bookingRef = useRef(null);

  if (error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <Page title="Tour">
        <section className="notfound">
          <div>
            <h2>Something went wrong</h2>
            <p className="muted" style={{ margin: '1.2rem 0 2rem' }}>We couldn't load this page. Please check your connection and try again.</p>
            <button className="btn solid" onClick={() => window.location.reload()}>Try again</button>
          </div>
        </section>
      </Page>
    );
  }
  if (loading || !t) {
    return (
      <Page title="Tour">
        <section className="page-hero"><div className="container"><div className="skeleton" style={{ height: '50svh' }} /></div></section>
      </Page>
    );
  }

  return (
    <Page title={t.title}>
      <PageHero
        image={img(t.image)}
        crumbs={[{ label: 'Tours', to: '/tours' }, { label: `${t.days} days` }]}
        eyebrow={t.subtitle}
        title={t.title}
      >
        <button className="btn solid" onClick={() => scrollToEl(bookingRef.current)}>Enquire about dates <Arrow /></button>
      </PageHero>

      <section className="section">
        <div className="container detail-grid">
          <div>
            <Reveal><span className="eyebrow">Overview</span></Reveal>
            <Reveal delay={0.1}><p className="lead" style={{ marginTop: '1.6rem' }}>{t.overview}</p></Reveal>

            <Reveal><h3 style={{ marginTop: '4rem' }}>Day by day</h3></Reveal>
            <Itinerary days={t.itinerary} />

            <Reveal><h3>What's included</h3></Reveal>
            <Stagger as="ul" className="includes" stagger={0.06}>
              {t.includes.map((x) => <RevealItem as="li" key={x} y={12}>{x}</RevealItem>)}
            </Stagger>

            <Reveal><h3 style={{ marginTop: '4rem' }}>Places on this journey</h3></Reveal>
            <Reveal className="stops">
              {t.stops.map((s) => <Link key={s.slug} to={`/destinations/${s.slug}`}>{s.name}</Link>)}
            </Reveal>
          </div>

          <Reveal as="aside" className="facts" delay={0.2}>
            <div className="fact"><span>Duration</span><span>{t.days} days</span></div>
            <div className="fact"><span>Level</span><span>{t.difficulty}</span></div>
            <div className="fact"><span>Season</span><span>{t.season}</span></div>
            <div className="fact"><span>Starts</span><span>{t.start}</span></div>
            <div className="fact"><span>Group size</span><span>{t.groupSize}</span></div>
            <div className="fact"><span>Guide</span><span>{site.owner}</span></div>
            <div className="fact">
              <span>This month</span>
              <span><i className={`dot ${t.inSeason ? '' : 'off'}`} style={{ marginRight: '.5rem' }} />{t.inSeason ? 'In season' : 'Out of season'}</span>
            </div>
            <div className="fact"><span>Price</span><span>{t.priceFrom ? `From PKR ${t.priceFrom.toLocaleString()}` : 'Quoted per group'}</span></div>
            <button className="btn solid" onClick={() => scrollToEl(bookingRef.current)}>Request a quote <Arrow /></button>
            <a href={whatsappLink(`Hi Afaq, I'm interested in the ${t.title} tour.`)} target="_blank" rel="noreferrer" className="btn wa" style={{ width: '100%', justifyContent: 'center' }}>
              <WhatsApp width={16} height={16} /> Ask on WhatsApp
            </a>
          </Reveal>
        </div>
      </section>

      <section className="section tight" ref={bookingRef} id="book">
        <div className="container">
          <div className="booking dark">
            <Reveal><span className="eyebrow">Book this journey</span></Reveal>
            <SplitText text={`Reserve *${t.title}*`} />
            <Reveal delay={0.1}><p>Tell us your dates and group size. Afaq will reply personally with availability and a quote.</p></Reveal>
            <EnquiryForm tour={t.slug} light />
          </div>
        </div>
      </section>
    </Page>
  );
}
