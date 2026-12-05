import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { useApi } from '../lib/api.js';
import { img, ease, MONTHS } from '../lib/utils.js';
import { DestinationCard } from '../components/Cards.jsx';
import { Reveal } from '../components/Motion.jsx';
import { Search } from '../components/Icons.jsx';
import { CTA } from './Home.jsx';

function Grid({ items }) {
  return (
    <motion.div layout className="grid cols-4">
      <AnimatePresence mode="popLayout">
        {items.map((d, i) => (
          <motion.div
            key={d.slug}
            layout
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.8, ease, delay: Math.min(i, 8) * 0.05 }}
          >
            <DestinationCard d={d} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const region = params.get('region') || '';
  const openNow = params.get('open') === 'now';
  const q = params.get('q') || '';

  const { data: regions } = useApi('/regions');
  const { data: all, loading, error } = useApi('/destinations');

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const filtered = useMemo(() => {
    if (!all) return [];
    const term = q.trim().toLowerCase();
    return all.filter(
      (d) =>
        (!region || d.region === region) &&
        (!openNow || d.openNow) &&
        (!term || `${d.name} ${d.area} ${d.summary} ${d.regionName}`.toLowerCase().includes(term)),
    );
  }, [all, region, openNow, q]);

  const grouped = !region && regions ? regions.map((r) => ({ ...r, items: filtered.filter((d) => d.region === r.slug) })).filter((r) => r.items.length) : null;
  const month = MONTHS[new Date().getMonth()];

  return (
    <Page title="Destinations">
      <PageHero
        image={img('hussaini-bridge')}
        eyebrow={`${all?.length ?? 32} places · 5 regions`}
        title="Every corner of *Gilgit-Baltistan*"
        text="Forts and glaciers, lakes and meadows, deserts and 8,000 m giants. Filter by region, or see what is open in the north right now."
      />

      <section className="section" style={{ paddingTop: 'clamp(3rem, 6vw, 5rem)' }}>
        <div className="container">
          <Reveal className="filters">
            <LayoutGroup id="region-chips">
              <div className="chips" role="group" aria-label="Filter by region">
                {[{ slug: '', name: 'All regions' }, ...(regions || [])].map((r) => (
                  <button key={r.slug || 'all'} className={`chip ${region === r.slug ? 'active' : ''}`} onClick={() => update('region', r.slug)} aria-pressed={region === r.slug}>
                    {region === r.slug && <motion.span layoutId="chip-bg" className="chip-bg" transition={{ duration: 0.5, ease }} />}
                    {r.name}
                  </button>
                ))}
              </div>
            </LayoutGroup>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <label className="toggle">
                <input type="checkbox" checked={openNow} onChange={(e) => update('open', e.target.checked ? 'now' : '')} />
                <span className="track" />
                Open in {month}
              </label>
              <label className="search">
                <Search />
                <span className="sr-only">Search destinations</span>
                <input type="search" placeholder="Search…" value={q} onChange={(e) => update('q', e.target.value)} />
              </label>
            </div>
          </Reveal>

          {error && <p className="empty">We couldn't load destinations right now. Please refresh the page.</p>}
          {loading && (
            <div className="grid cols-4">
              {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '3 / 4' }} />)}
            </div>
          )}
          {all && filtered.length === 0 && <p className="empty">Nothing matches those filters. Try another region or search.</p>}

          {grouped
            ? grouped.map((r) => (
                <div className="region-block" key={r.slug}>
                  <Reveal className="region-block-head">
                    <div>
                      <span className="eyebrow">{r.tagline}</span>
                      <h2 style={{ marginTop: '0.8rem' }}>{r.name}</h2>
                      <p>{r.summary}</p>
                    </div>
                    <span className="muted" style={{ fontSize: '.8rem', letterSpacing: '.2em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      {r.items.length} {r.items.length === 1 ? 'place' : 'places'}
                    </span>
                  </Reveal>
                  <Grid items={r.items} />
                </div>
              ))
            : filtered.length > 0 && <Grid items={filtered} />}
        </div>
      </section>
      <CTA />
    </Page>
  );
}
