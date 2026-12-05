import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { store } from '../lib/store.js';
import { validate, hasErrors } from '../lib/validate.js';
import { notify } from '../lib/mailer.js';
import { tours } from '../data/tours.js';

const router = Router();

// At most 10 form submissions per IP every 15 minutes.
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again in a few minutes.' } }));

// Silently accept bot submissions that fill the hidden honeypot field.
const honeypot = (req, res, next) => (req.body?.website ? res.status(201).json({ ok: true }) : next());
router.use(honeypot);

router.post('/enquiries', async (req, res, next) => {
  try {
    const { data, errors } = validate(req.body, {
      name: { required: true, max: 100 },
      email: { required: true, email: true, max: 150 },
      phone: { max: 30 },
      tour: { max: 100 },
      travelDate: { date: true, max: 30 },
      travellers: { int: true, min: 1, maxValue: 50 },
      message: { max: 2000 },
    });
    if (data.tour && !tours.some((t) => t.slug === data.tour) && data.tour !== 'custom') {
      errors.tour = 'Please choose a tour from the list.';
    }
    if (hasErrors(errors)) return res.status(422).json({ error: 'Please check the highlighted fields.', fields: errors });

    const saved = await store.insert('enquiries', { ...data, status: 'new' });
    const tourTitle = tours.find((t) => t.slug === data.tour)?.title || 'Custom trip';
    notify(`New trip enquiry — ${tourTitle}`, {
      Name: data.name, Email: data.email, Phone: data.phone, Tour: tourTitle,
      'Travel date': data.travelDate, Travellers: data.travellers, Message: data.message,
    });
    res.status(201).json({ ok: true, id: saved.id });
  } catch (err) {
    next(err);
  }
});

router.post('/messages', async (req, res, next) => {
  try {
    const { data, errors } = validate(req.body, {
      name: { required: true, max: 100 },
      email: { required: true, email: true, max: 150 },
      subject: { max: 150 },
      message: { required: true, max: 3000 },
    });
    if (hasErrors(errors)) return res.status(422).json({ error: 'Please check the highlighted fields.', fields: errors });
    const saved = await store.insert('messages', data);
    notify(`New message — ${data.subject || 'Website contact form'}`, {
      Name: data.name, Email: data.email, Subject: data.subject, Message: data.message,
    });
    res.status(201).json({ ok: true, id: saved.id });
  } catch (err) {
    next(err);
  }
});

router.post('/subscribers', async (req, res, next) => {
  try {
    const { data, errors } = validate(req.body, { email: { required: true, email: true, max: 150 } });
    if (hasErrors(errors)) return res.status(422).json({ error: errors.email, fields: errors });
    const { created } = await store.upsertBy('subscribers', 'email', { email: data.email.toLowerCase() });
    res.status(created ? 201 : 200).json({ ok: true, alreadySubscribed: !created });
  } catch (err) {
    next(err);
  }
});

export default router;
