# Off-Beat Travellers

Website for **Off-Beat Travellers**, a guide-led travel agency in Gilgit-Baltistan run by Afaq Uddin.

- **client/**: React 19 + Vite, React Router, Framer Motion (animations), Lenis (smooth scroll)
- **server/**: Node + Express API (destinations, tours, enquiries, contact messages, newsletter)

## Run it locally

In two terminals:

```bash
cd server && npm install && npm run dev   # API on :5000
cd client && npm install && npm run dev   # website on http://localhost:5173
```

Create `server/.env` first with `PORT`, `CLIENT_ORIGIN`, `ADMIN_KEY` and optionally `SMTP_*` / `NOTIFY_EMAIL`.

## Where to edit things

| What | File |
| --- | --- |
| Phone, WhatsApp, e-mail, social links | `client/src/config/site.js` |
| Destinations & regions | `server/src/data/destinations.js` |
| Tours & itineraries (add `priceFrom` to show a price) | `server/src/data/tours.js` |
| Photos | `client/public/images/` (`name.jpg` + `name-sm.jpg`) |
| Gallery captions | `client/src/lib/utils.js` |
| Colours & fonts | `client/src/styles/global.css` (`:root`) |

## Enquiries & messages

Form submissions are saved to `server/data/*.json`. To read them:

```bash
curl http://localhost:5000/api/admin/enquiries -H "x-admin-key: <ADMIN_KEY from server/.env>"
# also: /api/admin/messages, /api/admin/subscribers
```

To have Afaq e-mailed on every enquiry, fill in the `SMTP_*` and `NOTIFY_EMAIL` values in `server/.env`.

## Production

```bash
cd client && npm run build             # builds client/dist
cd server && NODE_ENV=production npm start  # serves the API and the built site on PORT (default 5000)
```

## Live site (Cloudflare Pages)

Live at **https://off-beat-travellers.pages.dev**. On Cloudflare the API runs as a Pages Function
(`client/functions/api/[[path]].js`), which reads the same data files in `server/src/data/`.
Form submissions are stored in the `SUBMISSIONS` KV namespace (see `client/wrangler.toml`).

```bash
cd client && npm run deploy   # build and publish to Cloudflare Pages
curl https://off-beat-travellers.pages.dev/api/admin/enquiries -H "x-admin-key: <ADMIN_KEY>"
```

`ADMIN_KEY` is a Cloudflare secret: change it with `npx wrangler pages secret put ADMIN_KEY --project-name off-beat-travellers`, then redeploy.
