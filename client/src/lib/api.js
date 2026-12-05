import { useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL || '/api';
const cache = new Map();

export async function apiGet(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(`${BASE}${path}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || 'Request failed'), { status: res.status });
  cache.set(path, body);
  return body;
}

export async function apiPost(path, data) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    throw Object.assign(new Error('We could not reach the server. Please check your connection and try again.'), { fields: {} });
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || 'Something went wrong.'), { fields: body.fields || {}, status: res.status });
  return body;
}

/** Fetch JSON from the API with loading/error state; results are cached per path. */
export function useApi(path) {
  const [state, setState] = useState(() => ({
    data: cache.get(path) ?? null,
    error: null,
    loading: !cache.has(path),
  }));
  useEffect(() => {
    if (!path) return;
    let alive = true;
    if (!cache.has(path)) setState({ data: null, error: null, loading: true });
    apiGet(path)
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }));
    return () => { alive = false; };
  }, [path]);
  return state;
}
