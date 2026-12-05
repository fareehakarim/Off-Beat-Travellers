import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { useApi } from '../lib/api.js';
import { img, pad } from '../lib/utils.js';
import { Reveal, ImageReveal, SplitText } from '../components/Motion.jsx';
import { Arrow } from '../components/Icons.jsx';
import { CTA } from './Home.jsx';

export default function Tours() {
  const { data: tours, loading, error } = useApi('/tours');

  return (
    <Page title="Tours">
      <PageHero
        image={img('shangrila')}
        eyebrow="Signature journeys"
        title="Journeys led by *the person* who planned them"
        text="Every tour can be adjusted to your dates, pace and comfort. Prices are quoted for your group, with no surprises."
      />
      <section className="section" style={{ paddingTop: 'clamp(3rem, 6vw, 5rem)' }}>
        <div className="container">
          {error && <p className="empty">We couldn't load tours right now. Please refresh the page.</p>}
          {loading && <div className="skeleton" style={{ height: '60svh' }} />}
          {tours?.map((t, i) => (
            <article className="tour-row" key={t.slug}>
              <Link to={`/tours/${t.slug}`} className="tour-row-media" aria-label={t.title}>
                <ImageReveal src={img(t.image)} alt={t.title} parallax style={{ width: '100%', height: '100%' }} />
              </Link>
              <div>
                <Reveal>
                  <span className="tour-row-num">{pad(i + 1)}</span>
                  {t.inSeason && <span className="card-badge" style={{ position: 'static', marginLeft: '1rem', background: 'var(--cream)' }}><i className="dot" />In season</span>}
                </Reveal>
                <SplitText as="h2" text={t.title} stagger={0.05} />
                <Reveal delay={0.1}><p className="subtitle">{t.subtitle}</p></Reveal>
                <Reveal delay={0.15}><p className="muted">{t.overview}</p></Reveal>
                <Reveal delay={0.2}>
                  <div className="tour-facts">
                    <div><small>Duration</small><b>{t.days} days</b></div>
                    <div><small>Level</small><b>{t.difficulty}</b></div>
                    <div><small>Season</small><b>{t.season}</b></div>
                  </div>
                  <Link to={`/tours/${t.slug}`} className="btn">View itinerary <Arrow /></Link>
                </Reveal>
              </div>
            </article>
          ))}
          <Reveal>
            <div className="season-note" style={{ marginTop: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem' }}>Have something else in mind? We build custom trips too.</span>
              <Link to="/contact" className="link">Design my trip <Arrow /></Link>
            </div>
          </Reveal>
        </div>
      </section>
      <CTA />
    </Page>
  );
}
