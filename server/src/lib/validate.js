const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * Validate a request body against a simple schema.
 * schema: { field: { required?, email?, max?, int?, min?, maxValue?, date? } }
 * Returns { data, errors } — errors is an object keyed by field.
 */
export function validate(body = {}, schema) {
  const data = {};
  const errors = {};
  for (const [field, rules] of Object.entries(schema)) {
    const raw = body[field];
    if (rules.int) {
      const n = Number.parseInt(raw, 10);
      if (raw === undefined || raw === '' || raw === null) {
        if (rules.required) errors[field] = 'This field is required.';
        continue;
      }
      if (!Number.isFinite(n) || (rules.min !== undefined && n < rules.min) || (rules.maxValue !== undefined && n > rules.maxValue)) {
        errors[field] = `Please enter a number between ${rules.min ?? 0} and ${rules.maxValue ?? '∞'}.`;
        continue;
      }
      data[field] = n;
      continue;
    }
    const value = clean(raw, rules.max ?? 500);
    if (!value) {
      if (rules.required) errors[field] = 'This field is required.';
      continue;
    }
    if (rules.email && !EMAIL.test(value)) {
      errors[field] = 'Please enter a valid email address.';
      continue;
    }
    if (rules.date && Number.isNaN(Date.parse(value))) {
      errors[field] = 'Please enter a valid date.';
      continue;
    }
    data[field] = value;
  }
  return { data, errors };
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
