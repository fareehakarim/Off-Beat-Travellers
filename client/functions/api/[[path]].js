// Cloudflare Pages Function: the site's /api, for the deployed site.
// Mirrors server/src/routes (catalog, forms, admin) and reads the same data files.
// Form submissions are stored in the SUBMISSIONS KV namespace; set ADMIN_KEY as a secret.
import { regions, destinations } from '../../../server/src/data/destinations.js';
import { tours } from '../../../server/src/data/tours.js';
import { validate, hasErrors } from '../../../server/src/lib/validate.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

const currentMonth = () =>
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

/* ── Catalog ─────────────────────────────────────────────────────────── */
function catalog(parts, query) {
  const [resource, slug] = parts;

  if (resource === 'regions' && !slug) {
    return json(regions.map((r) => ({ ...r, count: destinations.filter((d) => d.region === r.slug).length })));
  }

  if (resource === 'destinations' && !slug) {
    let list = destinations.map((d) => withStatus(d));
    const region = query.get('region');
    const q = query.get('q');
    if (region) list = list.filter((d) => d.region === region);
    if (query.get('open') === 'now') list = list.filter((d) => d.openNow);
    if (query.get('featured') === 'true') list = list.filter((d) => d.featured);
    if (q) {
      const term = q.toLowerCase();
      list = list.filter((d) => `${d.name} ${d.area} ${d.summary}`.toLowerCase().includes(term));
    }
    return json(list);
  }

  if (resource === 'destinations' && slug) {
    const d = destinations.find((x) => x.slug === slug);
    if (!d) return json({ error: 'Destination not found' }, 404);
    return json({
      ...withStatus(d),
      region: regions.find((r) => r.slug === d.region),
      tours: tours.filter((t) => t.destinations.includes(d.slug)).map(tourCard),
      nearby: destinations.filter((x) => x.region === d.region && x.slug !== d.slug).slice(0, 4).map((x) => withStatus(x)),
    });
  }

  if (resource === 'tours' && !slug) {
    let list = tours.map(tourCard);
    if (query.get('featured') === 'true') list = list.filter((t) => t.featured);
    return json(list);
  }

  if (resource === 'tours' && slug) {
    const t = tours.find((x) => x.slug === slug);
    if (!t) return json({ error: 'Tour not found' }, 404);
    return json({
      ...t,
      inSeason: t.months.includes(currentMonth()),
      stops: t.destinations.map((s) => destinations.find((d) => d.slug === s)).filter(Boolean).map((d) => withStatus(d)),
    });
  }

  if (resource === 'season' && !slug) {
    const month = currentMonth();
    const all = destinations.map((d) => withStatus(d, month));
    return json({
      month,
      open: all.filter((d) => d.openNow).length,
      closed: all.filter((d) => !d.openNow).map(({ slug: s, name, regionName }) => ({ slug: s, name, regionName })),
      best: all.filter((d) => d.bestNow).slice(0, 6),
      tours: tours.filter((t) => t.months.includes(month)).map(tourCard),
    });
  }

  return null;
}

/* ── Forms ───────────────────────────────────────────────────────────── */
const schemas = {
  enquiries: {
    name: { required: true, max: 100 },
    email: { required: true, email: true, max: 150 },
    phone: { max: 30 },
    tour: { max: 100 },
    travelDate: { date: true, max: 30 },
    travellers: { int: true, min: 1, maxValue: 50 },
    message: { max: 2000 },
  },
  messages: {
    name: { required: true, max: 100 },
    email: { required: true, email: true, max: 150 },
    subject: { max: 150 },
    message: { required: true, max: 3000 },
  },
  subscribers: { email: { required: true, email: true, max: 150 } },
};

// Light per-IP limit: 10 submissions per 15 minutes (KV is eventually consistent, so this is approximate).
async function rateLimited(env, ip) {
  const key = `ratelimit:${ip}:${Math.floor(Date.now() / (15 * 60 * 1000))}`;
  const count = Number((await env.SUBMISSIONS.get(key)) || 0);
  if (count >= 10) return true;
  await env.SUBMISSIONS.put(key, String(count + 1), { expirationTtl: 15 * 60 + 60 });
  return false;
}

async function submit(collection, request, env) {
  if (!env.SUBMISSIONS) return json({ error: 'Submissions are not configured yet.' }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (body?.website) return json({ ok: true }, 201); // honeypot
  if (await rateLimited(env, request.headers.get('cf-connecting-ip') || 'unknown')) {
    return json({ error: 'Too many submissions. Please try again in a few minutes.' }, 429);
  }

  const { data, errors } = validate(body, schemas[collection]);
  if (collection === 'enquiries' && data.tour && data.tour !== 'custom' && !tours.some((t) => t.slug === data.tour)) {
    errors.tour = 'Please choose a tour from the list.';
  }
  if (hasErrors(errors)) {
    const error = collection === 'subscribers' ? errors.email : 'Please check the highlighted fields.';
    return json({ error, fields: errors }, 422);
  }

  const createdAt = new Date().toISOString();
  const id = crypto.randomUUID();

  if (collection === 'subscribers') {
    const email = data.email.toLowerCase();
    const key = `subscribers:${email}`;
    if (await env.SUBMISSIONS.get(key)) return json({ ok: true, alreadySubscribed: true });
    await env.SUBMISSIONS.put(key, JSON.stringify({ id, createdAt, email }));
    return json({ ok: true, alreadySubscribed: false }, 201);
  }

  const record = { id, createdAt, ...data, ...(collection === 'enquiries' ? { status: 'new' } : {}) };
  await env.SUBMISSIONS.put(`${collection}:${createdAt}:${id}`, JSON.stringify(record));
  return json({ ok: true, id }, 201);
}

/* ── Admin (read-only) ───────────────────────────────────────────────── */
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function admin(collection, request, env) {
  const key = env.ADMIN_KEY;
  const given = request.headers.get('x-admin-key') || '';
  if (!key || !(await safeEqual(given, key))) return json({ error: 'Unauthorised' }, 401);
  if (!schemas[collection]) return json({ error: 'Unknown collection' }, 404);
  if (!env.SUBMISSIONS) return json([]);

  const keys = [];
  let cursor;
  do {
    const page = await env.SUBMISSIONS.list({ prefix: `${collection}:`, cursor });
    keys.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  const items = (await Promise.all(keys.map((k) => env.SUBMISSIONS.get(k, 'json')))).filter(Boolean);
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return json(items);
}

/* ── Router ──────────────────────────────────────────────────────────── */
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);

  try {
    if (request.method === 'GET' && parts[0] === 'health') return json({ ok: true });
    if (request.method === 'GET' && parts[0] === 'admin' && parts.length === 2) return admin(parts[1], request, env);
    if (request.method === 'GET') {
      const res = catalog(parts, url.searchParams);
      if (res) return res;
    }
    if (request.method === 'POST' && parts.length === 1 && schemas[parts[0]]) return submit(parts[0], request, env);
    return json({ error: 'Not found' }, 404);
  } catch (err) {
    console.error(err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
}
