// Pure security, escaping, validation, and timeline/audio helpers (zero DOM dependency — safe for Node/Vitest).

export const PAL = {
  pink: { bg: '#fdf0fa', a: '#ee5fa7', b: '#b9a4f0', d: '#6b4f9e', ink: '#3d3470', card: '255,255,255', op: 0.8 },
  mint: { bg: '#eefbf5', a: '#3fc79a', b: '#9fd8f0', d: '#2f7a78', ink: '#1f4a4d', card: '255,255,255', op: 0.8 },
  peach: { bg: '#fff3ec', a: '#ff8f70', b: '#ffcfa3', d: '#b4573f', ink: '#5a3328', card: '255,255,255', op: 0.8 },
  sky: { bg: '#eef6ff', a: '#5aa7ff', b: '#b9c6ff', d: '#3a5aa8', ink: '#243a6b', card: '255,255,255', op: 0.8 },
  lilac: { bg: '#f5f0ff', a: '#a47bff', b: '#f2a8e0', d: '#5d3fa0', ink: '#3a2a6e', card: '255,255,255', op: 0.8 },
  butter: { bg: '#fffbe9', a: '#f2b632', b: '#f7a6a6', d: '#9a6a1d', ink: '#5a4318', card: '255,255,255', op: 0.8 },
  aero: { bg: '#bfe9ff', a: '#1e90ff', b: '#58d68d', d: '#0a4d8c', ink: '#073b6b', card: '255,255,255', op: 0.55 },
  metro: { bg: '#f3f3f3', a: '#0078d7', b: '#e3008c', d: '#1f1f1f', ink: '#1f1f1f', card: '255,255,255', op: 0.95 },
  chrome: { bg: '#dfe5f1', a: '#6f8cff', b: '#ff9ee3', d: '#2d3350', ink: '#1b1f33', card: '255,255,255', op: 0.5 },
  y2kpop: { bg: '#ffd6f3', a: '#ff2fb3', b: '#6cd9ff', d: '#6a1fa8', ink: '#3a0d63', card: '255,255,255', op: 0.65 },
  metropop: { bg: '#ff2fb3', a: '#ff4fc4', b: '#ffe0f6', d: '#ffffff', ink: '#ffffff', card: '20,0,16', op: 0.7 },
};

export const VALID_PANEL_TYPES = new Set([
  'tl', 'rd', 'ob', 'tk', 'mid', 'wv', 'mx', 'pg', 'cover', 'title', 'text', 'video', 'image', 'sticker',
]);

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export const safeName = (s, fb = 'untitled') =>
  String(s || '')
    .replace(/[^\p{L}\p{N}\-_ ]+/gu, '')
    .trim() || fb;

export const isHex = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

export const safeThumb = (u) =>
  typeof u === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u)
    ? u
    : '';

export const isUuid = (s) =>
  typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export const isValidSlug = (s) =>
  typeof s === 'string' && /^[a-zA-Z0-9_-]{8,48}$/.test(s);

export const normPal = (p) => {
  if (typeof p === 'string' && PAL[p]) return { ...PAL[p] };
  if (p && typeof p === 'object' && isHex(p.bg) && isHex(p.a) && isHex(p.b) && isHex(p.d) && isHex(p.ink)) {
    return {
      bg: p.bg,
      a: p.a,
      b: p.b,
      d: p.d,
      ink: p.ink,
      card: typeof p.card === 'string' && /^\d{1,3},\d{1,3},\d{1,3}$/.test(p.card) ? p.card : '255,255,255',
      op: Number.isFinite(+p.op) ? Math.max(0, Math.min(1, +p.op)) : 0.8,
    };
  }
  return { ...PAL.pink };
};

export const validPal = (p) =>
  (typeof p === 'string' && !!PAL[p]) ||
  (!!p && typeof p === 'object' && isHex(p.bg) && isHex(p.a) && isHex(p.b) && isHex(p.d) && isHex(p.ink));

export function validateTemplate(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Invalid template object');
  const asp = +j.asp;
  if (!Number.isFinite(asp) || asp < 0.3 || asp > 3) throw new Error('Invalid aspect ratio');
  if (j.pal != null && !validPal(j.pal)) throw new Error('Invalid color palette');
  if (j.O != null && (typeof j.O !== 'object' || Array.isArray(j.O))) throw new Error('Invalid style settings');
  if (j.P != null && (!Array.isArray(j.P) || j.P.some((q) => !q || typeof q !== 'object' || !VALID_PANEL_TYPES.has(q.type)))) {
    throw new Error('Invalid panel list');
  }
  if (!j.pal && !j.O) throw new Error('Not a template file');
  return {
    ...j,
    asp,
    name: String(j.name || j.title || 'Imported template').slice(0, 80),
    pal: j.pal != null ? (typeof j.pal === 'string' ? j.pal : normPal(j.pal)) : 'pink',
    O: j.O ? { ...j.O } : {},
    P: Array.isArray(j.P) ? j.P.map((p) => ({ ...p })) : undefined,
    thumb: safeThumb(j.thumb),
  };
}

export function validateProjectData(rec) {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return null;
  const asp = Number.isFinite(+rec.asp) && +rec.asp >= 0.3 && +rec.asp <= 3 ? +rec.asp : 1.7778;
  const O = rec.O && typeof rec.O === 'object' && !Array.isArray(rec.O) ? rec.O : {};
  const P = Array.isArray(rec.P) ? rec.P.filter((q) => q && typeof q === 'object' && VALID_PANEL_TYPES.has(q.type)) : [];
  return {
    ...rec,
    name: String(rec.name || rec.title || 'Untitled project').slice(0, 120),
    asp,
    pal: normPal(rec.pal),
    O,
    P,
    snd: Array.isArray(rec.snd) ? rec.snd.filter((c) => c && typeof c === 'object' && c.id) : [],
    mk: Array.isArray(rec.mk) ? rec.mk.filter((m) => m && typeof m === 'object' && Number.isFinite(+m.t)) : [],
    credits: Array.isArray(rec.credits) ? rec.credits.slice(0, 120) : [],
    ext: Array.isArray(rec.ext) ? rec.ext : [],
  };
}

export function mergeSpans(sp) {
  if (!sp.length) return [];
  const sorted = sp.map((s) => [s[0], s[1]]).sort((a, b) => a[0] - b[0]);
  const out = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const l = out[out.length - 1];
    if (sorted[i][0] <= l[1] + 1e-6) l[1] = Math.max(l[1], sorted[i][1]);
    else out.push(sorted[i]);
  }
  return out;
}

export function formatBytes(bytes) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1073741824) return `${(n / 1048576).toFixed(1)} MB`;
  return `${(n / 1073741824).toFixed(2)} GB`;
}

export function newUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// Pure conflict resolution for Guest -> Cloud / multi-device project sync
export function resolveProjectConflict(localRec, remoteRec) {
  if (!localRec) return { action: 'pull', winner: remoteRec };
  if (!remoteRec) return { action: 'push', winner: localRec };
  const lTime = Number(localRec.updated || 0);
  const rTime = Number(new Date(remoteRec.updated_at || remoteRec.updated || 0).getTime());
  if (!Number.isFinite(rTime) || lTime > rTime + 1000) return { action: 'push', winner: localRec };
  if (rTime > lTime + 1000) return { action: 'pull', winner: remoteRec };
  return { action: 'noop', winner: remoteRec };
}

export function computeOrphanAssets(projects, allAssets) {
  const used = new Set();
  for (const pr of projects || []) {
    if (!pr) continue;
    (pr.snd || []).forEach((c) => c?.mid && used.add(c.mid));
    (pr.P || []).forEach((p) => p?.mid && used.add(p.mid));
    if (pr.cover) used.add(pr.cover);
    if (pr.midi) used.add(pr.midi);
  }
  return (allAssets || []).filter((a) => a && a.mid && !used.has(a.mid));
}

export function sanitizeDiagnostics(raw) {
  const safe = {};
  if (!raw || typeof raw !== 'object') return safe;
  if (typeof raw.appVersion === 'string') safe.appVersion = raw.appVersion.slice(0, 32);
  if (typeof raw.locale === 'string') safe.locale = raw.locale.slice(0, 8);
  if (typeof raw.webCodecs === 'boolean') safe.webCodecs = raw.webCodecs;
  if (typeof raw.mediaRecorder === 'boolean') safe.mediaRecorder = raw.mediaRecorder;
  if (typeof raw.viewport === 'string') safe.viewport = raw.viewport.slice(0, 32);
  if (typeof raw.userAgent === 'string') safe.userAgent = raw.userAgent.slice(0, 200);
  return safe;
}
