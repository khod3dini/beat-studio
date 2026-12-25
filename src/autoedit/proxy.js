// Auto Edit secure server-side proxy client (routes Pexels/Pixabay/NASA through Cloudflare Worker / Edge Function).
import { ENV } from '../core/env.js';
import { getSupabase } from '../auth/supabase.js';

export async function searchStockMediaProxy(provider, query, page = 1, orientation = 'portrait', target = 720) {
  const params = new URLSearchParams({
    provider: String(provider || 'nasa'),
    q: String(query || '').slice(0, 120),
    page: String(Math.max(1, Math.min(10, Number(page) || 1))),
    orientation: String(orientation || 'portrait'),
    target: String(Math.max(360, Math.min(1080, Number(target) || 720))),
  });
  const headers = {};
  const sb = getSupabase();
  if (sb) {
    const { data } = await sb.auth.getSession();
    if (data?.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
    }
  }
  const res = await fetch(`${ENV.apiBase}/media-search?${params.toString()}`, { headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const err = new Error(errBody.error || `Proxy HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}
