import { Link, useParams } from 'react-router-dom';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { useApi } from '../lib/api.js';
import { img, MONTHS, MONTHS_SHORT, pad } from '../lib/utils.js';
import { whatsappLink } from '../config/site.js';
import { Reveal, Stagger, RevealItem } from '../components/Motion.jsx';
import { DestinationCard, TourCard, bestRange } from '../components/Cards.jsx';
import { Arrow, WhatsApp } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

export function MonthBar({ open, best }) {
  const now = new Date().getMonth() + 1;
  return (
    <>
      <div className="months" role="img" aria-label={`Open ${open.map((m) => MONTHS[m - 1]).join(', ')}`}>
        {MONTHS_SHORT.map((m, i) => {
          const n = i + 1;
          const cls = [best.includes(n) ? 'best' : open.includes(n) ? 'open' : '', n === now ? 'now' : ''].join(' ');
          return <span key={m} className={cls}>{m.charAt(0)}</span>;
        })}
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--gold)' }} />Best</span>
        <span><i style={{ background: 'rgba(184,135,59,.25)' }} />Open</span>
        <span><i style={{ background: 'var(--cream)' }} />Closed</span>
      </div>
    </>
  );
}

export default function DestinationDetail() {
  const { slug } = useParams();
  const { data: d, error, loading } = useApi(`/destinations/${slug}`);

  if (error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <Page title="Destination">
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
  if (loading || !d) {
    return (
      <Page title="Destination">
        <section className="page-hero"><div className="container"><div className="skeleton" style={{ height: '50svh' }} /></div></section>
      </Page>
    );
  }

  const enquiry = `Hi Afaq, I'm interested in visiting ${d.name}.`;

  return (
    <Page title={d.name}>
      <PageHero
        image={img(d.image || d.region.image)}
        crumbs={[{ label: 'Destinations', to: '/destinations' }, { label: d.region.name, to: `/destinations?region=${d.region.slug}` }]}
        eyebrow={d.area}
        title={d.name}
        text={d.summary}
      />

      <section className="section">
        <div className="container detail-grid">
          <div>
            <Reveal><span className="eyebrow">About this place</span></Reveal>
            <Reveal delay={0.1}><p className="lead" style={{ marginTop: '1.6rem' }}>{d.description}</p></Reveal>
            {d.note && <Reveal><p className="notice">{d.note}</p></Reveal>}

            <Reveal><h3 style={{ marginTop: '3rem' }}>Highlights</h3></Reveal>
            <Stagger as="ul" className="highlights" stagger={0.08}>
              {d.highlights.map((h, i) => (
                <RevealItem as="li" key={h} y={16}><span>{pad(i + 1)}</span>{h}</RevealItem>
              ))}
            </Stagger>

            <Reveal>
              <h3 style={{ marginTop: '3rem', marginBottom: '1rem' }}>When to go</h3>
              <MonthBar open={d.open} best={d.best} />
            </Reveal>
          </div>

          <Reveal as="aside" className="facts" delay={0.2}>
            <div className="fact"><span>Region</span><span>{d.region.name}</span></div>
            <div className="fact"><span>Area</span><span>{d.area}</span></div>
            {d.altitude && <div className="fact"><span>Altitude</span><span>{d.altitude}</span></div>}
            <div className="fact"><span>Best time</span><span>{bestRange(d.best)}</span></div>
            {d.difficulty && <div className="fact"><span>Difficulty</span><span>{d.difficulty}</span></div>}
            <div className="fact">
              <span>Right now</span>
              <span><i className={`dot ${d.openNow ? '' : 'off'}`} style={{ marginRight: '.5rem' }} />{d.openNow ? 'Open' : 'Out of season'}</span>
            </div>
            <Link to={`/contact?about=${encodeURIComponent(d.name)}`} className="btn solid">Plan a visit <Arrow /></Link>
            <a href={whatsappLink(enquiry)} target="_blank" rel="noreferrer" className="btn wa" style={{ width: '100%', justifyContent: 'center' }}>
              <WhatsApp width={16} height={16} /> Ask on WhatsApp
            </a>
          </Reveal>
        </div>
      </section>

      {d.tours.length > 0 && (
        <section className="section cream">
          <div className="container">
            <div className="section-head">
              <div>
                <Reveal><span className="eyebrow">Journeys that visit</span></Reveal>
                <Reveal delay={0.1}><h2>Go with us</h2></Reveal>
              </div>
            </div>
            <Stagger className="grid cols-3">
              {d.tours.map((t) => <RevealItem key={t.slug}><TourCard t={t} /></RevealItem>)}
            </Stagger>
          </div>
        </section>
      )}

      {d.nearby.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <Reveal><span className="eyebrow">Also in {d.region.name}</span></Reveal>
                <Reveal delay={0.1}><h2>Nearby</h2></Reveal>
              </div>
              <Reveal><Link to={`/destinations?region=${d.region.slug}`} className="link">Whole region <Arrow /></Link></Reveal>
            </div>
            <Stagger className="grid cols-4">
              {d.nearby.map((n) => <RevealItem key={n.slug}><DestinationCard d={n} /></RevealItem>)}
            </Stagger>
          </div>
        </section>
      )}
    </Page>
  );
}
