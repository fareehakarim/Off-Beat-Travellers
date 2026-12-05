import { Router } from 'express';
import crypto from 'node:crypto';
import { store } from '../lib/store.js';

const router = Router();
const COLLECTIONS = ['enquiries', 'messages', 'subscribers'];

// Read-only access to submissions: send the ADMIN_KEY in the `x-admin-key` header.
router.use((req, res, next) => {
  const key = process.env.ADMIN_KEY;
  const given = req.get('x-admin-key') || '';
  const ok = key && given.length === key.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(key));
  if (!ok) return res.status(401).json({ error: 'Unauthorised' });
  next();
});

router.get('/:collection', async (req, res, next) => {
  if (!COLLECTIONS.includes(req.params.collection)) return res.status(404).json({ error: 'Unknown collection' });
  try {
    const items = await store.list(req.params.collection);
    res.json(items.reverse());
  } catch (err) {
    next(err);
  }
});

export default router;
