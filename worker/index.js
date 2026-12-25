// Beat Studio Cloudflare Worker:
//   * Serves compiled Vite SPA static assets via env.ASSETS with security headers.
//   * /api/health        -> status & configured provider flags (never exposes secret values).
//   * /api/media-search  -> rate-limited server-side proxy for Pexels, Pixabay, and NASA.
//   * /api/r2/*          -> optional R2 upload/download/delete endpoints (returns 501 until R2 binding is attached).

const RATE_MAP = new Map();

function secHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    ...extra,
  };
}

function corsHeaders(request, env) {
  const origin = request.headers.get('origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = origin && (allowed.includes(origin) || allowed.includes('*'));
  return {
    'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || '*'),
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Vary': 'Origin',
  };
}

function jsonResp(data, status, request, env, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: secHeaders({
      ...corsHeaders(request, env),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    }),
  });
}

function checkRate(ip, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const slot = RATE_MAP.get(ip);
  if (!slot || now > slot.reset) {
    RATE_MAP.set(ip, { n: 1, reset: now + windowMs });
    return true;
  }
  slot.n++;
  return slot.n <= limit;
}

function pickVideoFile(files, target) {
  let best = null;
  for (const f of files) {
    if (!f.url || !f.w) continue;
    const s = Math.min(f.w, f.h);
    const d = Math.abs(s - target) + (s < target * 0.7 ? 600 : 0);
    if (!best || d < best.d) best = { d, f };
  }
  return best ? best.f : null;
}

async function verifySupabaseJwt(request, env) {
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ') || !env.SUPABASE_URL) return null;
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: auth, apikey: env.SUPABASE_PUBLISHABLE_KEY || '' },
  });
  if (!r.ok) return null;
  const user = await r.json().catch(() => null);
  return user && user.id ? user : null;
}

async function handleMediaSearch(request, env) {
  const url = new URL(request.url);
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  if (!checkRate(ip, 40, 60_000)) {
    return jsonResp({ error: 'Rate limit exceeded. Try again in a minute.' }, 429, request, env);
  }

  const prov = url.searchParams.get('provider') || 'nasa';
  const q = String(url.searchParams.get('q') || '').trim().slice(0, 120);
  const page = Math.max(1, Math.min(10, Number(url.searchParams.get('page')) || 1));
  const orientation = ['portrait', 'landscape', 'square'].includes(url.searchParams.get('orientation'))
    ? url.searchParams.get('orientation')
    : 'portrait';
  const target = Math.max(360, Math.min(1080, Number(url.searchParams.get('target')) || 720));

  if (!['pexels', 'pixabay', 'nasa'].includes(prov)) {
    return jsonResp({ error: 'Unsupported provider' }, 400, request, env);
  }
  if (!q) {
    return jsonResp({ error: 'Query q is required' }, 400, request, env);
  }

  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let items = [];
  if (prov === 'pexels') {
    if (!env.PEXELS_API_KEY) {
      return jsonResp({ error: 'Server Pexels key not configured. Enable "Use my own API key" or choose NASA.' }, 503, request, env);
    }
    const r = await fetch(
      `https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=30&page=${page}&orientation=${orientation}`,
      { headers: { Authorization: env.PEXELS_API_KEY } },
    );
    if (!r.ok) return jsonResp({ error: `Pexels HTTP ${r.status}` }, r.status, request, env);
    const d = await r.json();
    items = (d.videos || []).map((v) => {
      const f = pickVideoFile(
        (v.video_files || []).filter((x) => x.file_type === 'video/mp4').map((x) => ({ url: x.link, w: x.width, h: x.height })),
        target,
      );
      return f ? { id: `pexels:${v.id}`, url: f.url, w: f.w, h: f.h, dur: v.duration || 0, credit: v.user?.name || 'Pexels', page: v.url || '', src: 'Pexels' } : null;
    }).filter(Boolean);
  } else if (prov === 'pixabay') {
    if (!env.PIXABAY_API_KEY) {
      return jsonResp({ error: 'Server Pixabay key not configured. Enable "Use my own API key" or choose NASA.' }, 503, request, env);
    }
    const r = await fetch(
      `https://pixabay.com/api/videos/?key=${encodeURIComponent(env.PIXABAY_API_KEY)}&q=${encodeURIComponent(q)}&per_page=40&page=${page}`,
    );
    if (!r.ok) return jsonResp({ error: `Pixabay HTTP ${r.status}` }, r.status, request, env);
    const d = await r.json();
    items = (d.hits || []).map((v) => {
      const f = pickVideoFile(
        Object.values(v.videos || {}).map((x) => ({ url: x.url, w: x.width, h: x.height })),
        target,
      );
      return f ? { id: `pixabay:${v.id}`, url: f.url, w: f.w, h: f.h, dur: v.duration || 0, credit: v.user || 'Pixabay', page: v.pageURL || '', src: 'Pixabay' } : null;
    }).filter(Boolean);
  } else {
    const r = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=video&page=${page}`);
    if (!r.ok) return jsonResp({ error: `NASA HTTP ${r.status}` }, r.status, request, env);
    const d = await r.json();
    items = (d.collection?.items || []).map((it) => {
      const id = it.data?.[0]?.nasa_id;
      return id ? { id: `nasa:${id}`, coll: it.href, w: 1280, h: 720, dur: 0, credit: 'NASA', page: `https://images.nasa.gov/details/${encodeURIComponent(id)}`, src: 'NASA' } : null;
    }).filter(Boolean);
  }

  const resp = jsonResp({ provider: prov, items }, 200, request, env, 'public, max-age=300');
  await cache.put(cacheKey, resp.clone());
  return resp;
}

async function handleR2Stub(request, env, subPath) {
  if (!env.MEDIA_BUCKET) {
    return jsonResp({ error: 'Cloudflare R2 is not enabled on this deployment. Using Supabase Storage.' }, 501, request, env);
  }
  const user = await verifySupabaseJwt(request, env);
  if (!user) return jsonResp({ error: 'Unauthorized' }, 401, request, env);

  if (subPath === 'delete-objects' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const keys = Array.isArray(body.keys) ? body.keys.filter((k) => typeof k === 'string' && k.startsWith(`${user.id}/`)) : [];
    if (keys.length) await env.MEDIA_BUCKET.delete(keys);
    return jsonResp({ deleted: keys.length }, 200, request, env);
  }

  return jsonResp({ error: 'Enable R2 presigned credentials via Wrangler secrets to use direct presigned URLs.' }, 501, request, env);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (url.pathname === '/api/health') {
      return jsonResp({
        ok: true,
        service: 'beat-studio',
        providers: {
          nasa: true,
          pexels: Boolean(env.PEXELS_API_KEY),
          pixabay: Boolean(env.PIXABAY_API_KEY),
          r2: Boolean(env.MEDIA_BUCKET),
        },
      }, 200, request, env);
    }

    if (url.pathname === '/api/media-search' && request.method === 'GET') {
      return handleMediaSearch(request, env);
    }

    if (url.pathname.startsWith('/api/r2/')) {
      return handleR2Stub(request, env, url.pathname.slice('/api/r2/'.length));
    }

    // Static assets / SPA fallback (gracefully handles API-only deploy before static assets are uploaded)
    if (!env.ASSETS) {
      return jsonResp({
        ok: true,
        service: 'beat-studio-api',
        note: 'API Worker is live. Attach dist/ static assets via Wrangler/Workers Builds to serve the full SPA from this domain.',
        endpoints: ['/api/health', '/api/media-search', '/api/r2/*'],
      }, 200, request, env);
    }
    try {
      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      const extra = secHeaders();
      for (const [k, v] of Object.entries(extra)) headers.set(k, v);
      return new Response(assetRes.body, { status: assetRes.status, statusText: assetRes.statusText, headers });
    } catch (err) {
      ctx.waitUntil(Promise.resolve(console.error(JSON.stringify({ msg: 'asset_fetch_error', path: url.pathname, err: String(err) }))));
      return new Response('Internal error', { status: 500, headers: secHeaders() });
    }
  },
};
