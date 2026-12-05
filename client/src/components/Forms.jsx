import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiPost, useApi } from '../lib/api.js';
import { ease } from '../lib/utils.js';
import { Arrow, Check } from './Icons.jsx';

function Field({ label, name, error, as = 'input', full, children, ...props }) {
  const Tag = as;
  const id = `f-${name}`;
  return (
    <div className={`field ${full ? 'full' : ''} ${error ? 'error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-err` : undefined} {...props}>
        {children}
      </Tag>
      {error && <span className="err" id={`${id}-err`}>{error}</span>}
    </div>
  );
}

function useForm(initial, endpoint) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', msg: '' });

  const bind = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (e) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
    },
    error: errors[name],
  });

  const submit = async (e) => {
    e.preventDefault();
    const honeypot = e.currentTarget.elements.website?.value;
    setStatus({ state: 'loading', msg: '' });
    try {
      await apiPost(endpoint, { ...values, website: honeypot });
      setStatus({ state: 'done', msg: '' });
    } catch (err) {
      setErrors(err.fields || {});
      setStatus({ state: 'error', msg: err.message });
    }
  };

  const reset = () => {
    setValues(initial);
    setErrors({});
    setStatus({ state: 'idle', msg: '' });
  };

  return { bind, submit, status, reset };
}

function Success({ title, text, onReset }) {
  return (
    <motion.div className="success" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
      <motion.div initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
        <Check />
      </motion.div>
      <h3>{title}</h3>
      <p style={{ maxWidth: '42ch', opacity: 0.8 }}>{text}</p>
      <button className="link" onClick={onReset}>Send another <Arrow /></button>
    </motion.div>
  );
}

const Honeypot = () => (
  <div className="honeypot" aria-hidden="true">
    <label htmlFor="f-website">Website</label>
    <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
  </div>
);

/** Trip enquiry / booking request. */
export function EnquiryForm({ tour = '', message = '', light }) {
  const { data: tours } = useApi('/tours');
  const { bind, submit, status, reset } = useForm({ name: '', email: '', phone: '', tour, travelDate: '', travellers: '2', message }, '/enquiries');
  const today = new Date().toISOString().slice(0, 10);

  return (
    <AnimatePresence mode="wait">
      {status.state === 'done' ? (
        <Success
          key="ok"
          title="Thank you, we'll be in touch."
          text="Afaq personally reads every enquiry and will reply within a day or two with ideas, dates and a quote."
          onReset={reset}
        />
      ) : (
        <motion.form key="form" className="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -10 }} style={{ position: 'relative' }}>
          <Honeypot />
          <Field label="Full name" autoComplete="name" required {...bind('name')} />
          <Field label="E-mail" type="email" autoComplete="email" required {...bind('email')} />
          <Field label="Phone / WhatsApp" type="tel" autoComplete="tel" {...bind('phone')} />
          <Field label="Journey" as="select" {...bind('tour')}>
            <option value="">Not sure yet</option>
            {tours?.map((t) => (
              <option key={t.slug} value={t.slug}>{t.title} · {t.days} days</option>
            ))}
            <option value="custom">A custom trip</option>
          </Field>
          <Field label="Preferred start date" type="date" min={today} {...bind('travelDate')} />
          <Field label="Travellers" type="number" min="1" max="50" {...bind('travellers')} />
          <Field label="Tell us about your trip" as="textarea" rows="4" full placeholder="Interests, pace, comfort level, anything we should know…" {...bind('message')} />
          {status.state === 'error' && <p className="form-status error" role="alert">{status.msg}</p>}
          <div className="full">
            <button type="submit" className={`btn ${light ? 'gold' : 'solid'}`} disabled={status.state === 'loading'}>
              {status.state === 'loading' ? 'Sending…' : 'Send enquiry'} <Arrow />
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

/** General contact message. */
export function ContactForm() {
  const { bind, submit, status, reset } = useForm({ name: '', email: '', subject: '', message: '' }, '/messages');
  return (
    <AnimatePresence mode="wait">
      {status.state === 'done' ? (
        <Success key="ok" title="Message received." text="Thank you for writing. We'll get back to you soon." onReset={reset} />
      ) : (
        <motion.form key="form" className="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -10 }} style={{ position: 'relative' }}>
          <Honeypot />
          <Field label="Full name" autoComplete="name" required {...bind('name')} />
          <Field label="E-mail" type="email" autoComplete="email" required {...bind('email')} />
          <Field label="Subject" full {...bind('subject')} />
          <Field label="Message" as="textarea" rows="5" full required {...bind('message')} />
          {status.state === 'error' && <p className="form-status error" role="alert">{status.msg}</p>}
          <div className="full">
            <button type="submit" className="btn solid" disabled={status.state === 'loading'}>
              {status.state === 'loading' ? 'Sending…' : 'Send message'} <Arrow />
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
