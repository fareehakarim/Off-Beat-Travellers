// Tiny JSON-file store. Good for a small agency site; swap for a database
// (MongoDB, Postgres…) later without changing the routes' shape.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = path.resolve(process.env.DATA_DIR || 'data');
const queues = new Map();

async function readCollection(name) {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, `${name}.json`), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeCollection(name, items) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${name}.json`);
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items, null, 2));
  await fs.rename(tmp, file);
}

// Serialise writes per collection so concurrent requests never clobber each other.
function withLock(name, fn) {
  const prev = queues.get(name) || Promise.resolve();
  const next = prev.then(fn, fn);
  queues.set(name, next.catch(() => {}));
  return next;
}

export const store = {
  list: (name) => readCollection(name),
  insert: (name, record) =>
    withLock(name, async () => {
      const items = await readCollection(name);
      const saved = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...record };
      items.push(saved);
      await writeCollection(name, items);
      return saved;
    }),
  upsertBy: (name, key, record) =>
    withLock(name, async () => {
      const items = await readCollection(name);
      const existing = items.find((i) => i[key] === record[key]);
      if (existing) return { record: existing, created: false };
      const saved = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...record };
      items.push(saved);
      await writeCollection(name, items);
      return { record: saved, created: true };
    }),
};
