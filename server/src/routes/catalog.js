import { Router } from 'express';
import { regions, destinations } from '../data/destinations.js';
import { tours } from '../data/tours.js';

const router = Router();

// Current month in Gilgit-Baltistan (PKT), 1-12.
export const currentMonth = () =>
  Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Karachi' }).format(new Date()));

const withStatus = (d, month = currentMonth()) => ({
  ...d,
  openNow: d.open.includes(month),
  bestNow: d.best.includes(month),
  regionName: regions.find((r) => r.slug === d.region)?.name,
});

const tourCard = (t) => {
  const { itinerary, includes, ...rest } = t;
  return { ...rest, inSeason: t.months.includes(currentMonth()) };
};

router.get('/regions', (_req, res) => {
  res.json(
    regions.map((r) => ({
      ...r,
      count: destinations.filter((d) => d.region === r.slug).length,
    })),
  );
});

router.get('/destinations', (req, res) => {
  const { region, open, featured, q } = req.query;
  let list = destinations.map((d) => withStatus(d));
  if (region) list = list.filter((d) => d.region === region);
  if (open === 'now') list = list.filter((d) => d.openNow);
  if (featured === 'true') list = list.filter((d) => d.featured);
  if (q) {
    const term = String(q).toLowerCase();
    list = list.filter((d) => `${d.name} ${d.area} ${d.summary}`.toLowerCase().includes(term));
  }
  res.json(list);
});

router.get('/destinations/:slug', (req, res) => {
  const d = destinations.find((x) => x.slug === req.params.slug);
  if (!d) return res.status(404).json({ error: 'Destination not found' });
  res.json({
    ...withStatus(d),
    region: regions.find((r) => r.slug === d.region),
    tours: tours.filter((t) => t.destinations.includes(d.slug)).map(tourCard),
    nearby: destinations
      .filter((x) => x.region === d.region && x.slug !== d.slug)
      .slice(0, 4)
      .map((x) => withStatus(x)),
  });
});

router.get('/tours', (req, res) => {
  let list = tours.map(tourCard);
  if (req.query.featured === 'true') list = list.filter((t) => t.featured);
  res.json(list);
});

router.get('/tours/:slug', (req, res) => {
  const t = tours.find((x) => x.slug === req.params.slug);
  if (!t) return res.status(404).json({ error: 'Tour not found' });
  res.json({
    ...t,
    inSeason: t.months.includes(currentMonth()),
    stops: t.destinations
      .map((slug) => destinations.find((d) => d.slug === slug))
      .filter(Boolean)
      .map((d) => withStatus(d)),
  });
});

// "Right now in Gilgit-Baltistan" — what is open this month.
router.get('/season', (_req, res) => {
  const month = currentMonth();
  const all = destinations.map((d) => withStatus(d, month));
  res.json({
    month,
    open: all.filter((d) => d.openNow).length,
    closed: all.filter((d) => !d.openNow).map(({ slug, name, regionName }) => ({ slug, name, regionName })),
    best: all.filter((d) => d.bestNow).slice(0, 6),
    tours: tours.filter((t) => t.months.includes(month)).map(tourCard),
  });
});

export default router;
