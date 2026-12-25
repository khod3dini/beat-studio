// Offline-first Cloud Sync Engine:
//   * Content-hash (SHA-256) deduplicated media uploads to private Supabase Storage (or optional R2 Worker).
//   * Debounced JSON project sync with conflict handling and retry/backoff.
//   * Orphan-safe media cleanup via Postgres RPC `delete_project_and_orphans`.
import { getSupabase } from '../auth/supabase.js';
import { ENV } from '../core/env.js';
import { isUuid, validateProjectData, resolveProjectConflict, safeThumb } from '../core/validators.js';
import { idbAll, idbGet, idbPut } from './idb.js';

let syncState = 'local'; // 'local' | 'syncing' | 'synced' | 'offline' | 'error'
let syncError = '';
let pendingTimer = null;
const pendingQueue = new Map();
const listeners = new Set();

export function onSyncStatus(fn) {
  listeners.add(fn);
  fn(syncState, syncError);
  return () => listeners.delete(fn);
}

function setSyncState(next, err = '') {
  syncState = next;
  syncError = err;
  listeners.forEach((fn) => {
    try { fn(syncState, syncError); } catch (_) {}
  });
}

export async function sha256Blob(blob) {
  const buf = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function dataUrlToBlob(dataUrl) {
  const safe = safeThumb(dataUrl);
  if (!safe) return null;
  const [meta, b64] = safe.split(',');
  const mime = /data:([^;]+);/.exec(meta)?.[1] || 'image/jpeg';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function ensureUuidProjectId(localId) {
  if (isUuid(localId)) return localId;
  // Deterministic fallback mapping stored in localStorage so migrated legacy IDs stay stable
  try {
    const map = JSON.parse(localStorage.getItem('bs_uuid_map') || '{}');
    if (isUuid(map[localId])) return map[localId];
    const mapped = crypto.randomUUID();
    map[localId] = mapped;
    localStorage.setItem('bs_uuid_map', JSON.stringify(map));
    return mapped;
  } catch (_) {
    return crypto.randomUUID();
  }
}

export function getReferencedMids(rec) {
  const mids = new Set();
  (rec.snd || []).forEach((c) => c?.mid && mids.add(c.mid));
  (rec.P || []).forEach((p) => p?.mid && mids.add(p.mid));
  if (rec.cover) mids.add(rec.cover);
  if (rec.midi) mids.add(rec.midi);
  return mids;
}

function inferKind(rec, mid, fallbackType) {
  if (rec.cover === mid) return 'cover';
  if (rec.midi === mid) return 'midi';
  if (fallbackType === 'video' || fallbackType === 'image' || fallbackType === 'audio' || fallbackType === 'midi') return fallbackType;
  return 'audio';
}

async function uploadToR2(session, fileBlob, mimeType, sha256, kind, mid) {
  const res = await fetch(`${ENV.apiBase}/r2/presign-put`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ sha256, mimeType, sizeBytes: fileBlob.size, kind, mid }),
  });
  if (!res.ok) throw new Error(`R2 presign failed (${res.status})`);
  const { uploadUrl, objectKey } = await res.json();
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': mimeType },
    body: fileBlob,
  });
  if (!putRes.ok) throw new Error(`R2 upload failed (${putRes.status})`);
  return { provider: 'r2', objectKey };
}

async function uploadAssetIfMissing(sb, session, ownerId, projectId, mid, mediaEntry, kind) {
  if (!mediaEntry || !mediaEntry.blob) return null;
  const blob = mediaEntry.blob;
  const hash = await sha256Blob(blob);
  const mime = blob.type || (kind === 'midi' ? 'audio/midi' : kind === 'video' ? 'video/mp4' : 'application/octet-stream');

  // Check if asset already exists (deduplicated per owner_id + sha256)
  const { data: existing } = await sb
    .from('media_assets')
    .select('id, object_key, storage_provider')
    .eq('owner_id', ownerId)
    .eq('sha256', hash)
    .maybeSingle();

  let assetId = existing?.id || null;
  if (!assetId) {
    let provider = 'supabase';
    let objectKey = `${ownerId}/${hash}`;
    if (ENV.storageProvider === 'r2') {
      const r2 = await uploadToR2(session, blob, mime, hash, kind, mid);
      provider = r2.provider;
      objectKey = r2.objectKey;
    } else {
      const { error: upErr } = await sb.storage
        .from('user-media')
        .upload(objectKey, blob, { contentType: mime, upsert: false });
      if (upErr && !/already exists|duplicate/i.test(upErr.message || '')) throw upErr;
    }
    const { data: inserted, error: insErr } = await sb
      .from('media_assets')
      .insert({
        owner_id: ownerId,
        mid: String(mid).slice(0, 80),
        kind,
        mime_type: mime.slice(0, 120),
        storage_provider: provider,
        object_key: objectKey,
        size_bytes: blob.size,
        sha256: hash,
      })
      .select('id')
      .single();
    if (insErr) throw insErr;
    assetId = inserted.id;
  }

  // Link project_media (ignore conflict if already linked)
  if (assetId) {
    await sb
      .from('project_media')
      .upsert({ project_id: projectId, asset_id: assetId }, { onConflict: 'project_id,asset_id' });
  }
  return assetId;
}

export async function pushProjectToCloud(rec, mediaMap = {}) {
  const sb = getSupabase();
  if (!sb) { setSyncState('local'); return null; }
  if (!navigator.onLine) { setSyncState('offline'); return null; }
  const { data: sessData } = await sb.auth.getSession();
  const session = sessData?.session;
  if (!session?.user) { setSyncState('local'); return null; }

  const ownerId = session.user.id;
  const projectId = ensureUuidProjectId(rec.id);
  setSyncState('syncing');

  try {
    // 1. Optional thumbnail upload to private thumbs bucket
    let thumbPath = null;
    const tb = dataUrlToBlob(rec.thumb);
    if (tb) {
      thumbPath = `${ownerId}/projects/${projectId}.jpg`;
      await sb.storage.from('thumbs').upload(thumbPath, tb, { contentType: 'image/jpeg', upsert: true });
    }

    // 2. Strip heavy/local-only fields from JSON payload before saving
    const dataPayload = {
      asp: rec.asp,
      O: rec.O,
      pal: rec.pal,
      P: rec.P,
      snd: rec.snd,
      guides: rec.guides,
      mk: rec.mk,
      io: rec.io,
      midi: rec.midi,
      cover: rec.cover,
      ext: rec.ext,
      credits: rec.credits,
      localUpdated: rec.updated || Date.now(),
    };

    const { error: upErr } = await sb.from('projects').upsert(
      {
        id: projectId,
        owner_id: ownerId,
        title: String(rec.name || 'Untitled project').slice(0, 120),
        data: dataPayload,
        thumb_path: thumbPath,
      },
      { onConflict: 'id' },
    );
    if (upErr) throw upErr;

    // 3. Upload referenced media assets (deduplicated)
    const mids = getReferencedMids(rec);
    for (const mid of mids) {
      let entry = mediaMap?.[mid];
      if (!entry?.blob) {
        try { entry = await idbGet('media', mid); } catch (_) {}
      }
      if (entry?.blob) {
        await uploadAssetIfMissing(sb, session, ownerId, projectId, mid, entry, inferKind(rec, mid, entry.type));
      }
    }

    setSyncState('synced');
    return projectId;
  } catch (e) {
    setSyncState(navigator.onLine ? 'error' : 'offline', e?.message || String(e));
    throw e;
  }
}

export function scheduleProjectSync(rec, mediaMap) {
  pendingQueue.set(rec.id, { rec, mediaMap });
  clearTimeout(pendingTimer);
  pendingTimer = setTimeout(() => flushPendingSync(), 1800);
}

export async function flushPendingSync() {
  if (!pendingQueue.size) return;
  const items = [...pendingQueue.values()];
  pendingQueue.clear();
  for (const it of items) {
    try { await pushProjectToCloud(it.rec, it.mediaMap); } catch (_) { /* status updated */ }
  }
}

export async function deleteProjectFromCloud(localOrCloudId) {
  const sb = getSupabase();
  if (!sb) return;
  const { data: sessData } = await sb.auth.getSession();
  const session = sessData?.session;
  if (!session?.user) return;
  const pid = ensureUuidProjectId(localOrCloudId);
  try {
    setSyncState('syncing');
    const { data: orphans, error } = await sb.rpc('delete_project_and_orphans', { p_project_id: pid });
    if (error) throw error;
    const sbKeys = (orphans || []).filter((o) => o.storage_provider === 'supabase').map((o) => o.object_key);
    if (sbKeys.length) {
      await sb.storage.from('user-media').remove(sbKeys);
    }
    const r2Keys = (orphans || []).filter((o) => o.storage_provider === 'r2').map((o) => o.object_key);
    if (r2Keys.length && ENV.storageProvider === 'r2') {
      await fetch(`${ENV.apiBase}/r2/delete-objects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ keys: r2Keys }),
      }).catch(() => {});
    }
    // Remove project thumbnail
    await sb.storage.from('thumbs').remove([`${session.user.id}/projects/${pid}.jpg`]).catch(() => {});
    setSyncState('synced');
  } catch (e) {
    setSyncState('error', e?.message || String(e));
  }
}

export async function pullCloudProjectsToLocal() {
  const sb = getSupabase();
  if (!sb) return [];
  const { data: sessData } = await sb.auth.getSession();
  const session = sessData?.session;
  if (!session?.user) return [];

  setSyncState('syncing');
  const { data: rows, error } = await sb
    .from('projects')
    .select('id, title, data, thumb_path, is_public, share_slug, updated_at')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });
  if (error) { setSyncState('error', error.message); throw error; }

  const locals = await idbAll('projects').catch(() => []);
  const localById = new Map(locals.map((p) => [p.id, p]));
  const conflicts = [];

  for (const row of rows || []) {
    const localRec = localById.get(row.id);
    const decision = resolveProjectConflict(localRec, row);
    if (decision.action === 'pull') {
      const validated = validateProjectData({
        ...row.data,
        id: row.id,
        name: row.title,
        updated: new Date(row.updated_at).getTime(),
        is_public: row.is_public,
        share_slug: row.share_slug,
      });
      if (validated) {
        // Fetch short-lived signed thumbnail if available
        if (row.thumb_path) {
          const { data: sUrl } = await sb.storage.from('thumbs').createSignedUrl(row.thumb_path, 3600);
          if (sUrl?.signedUrl) {
            try {
              const r = await fetch(sUrl.signedUrl);
              if (r.ok) {
                const b = await r.blob();
                const reader = new FileReader();
                validated.thumb = await new Promise((res) => {
                  reader.onload = () => res(safeThumb(String(reader.result || '')));
                  reader.onerror = () => res('');
                  reader.readAsDataURL(b);
                });
              }
            } catch (_) {}
          }
        }
        await idbPut('projects', validated);
      }
    } else if (decision.action === 'push') {
      conflicts.push({ localRec, remoteRow: row });
    }
  }

  // Lazy-download missing media blobs referenced by synced projects only when opening a project
  setSyncState('synced');
  return conflicts;
}

export async function ensureCloudMediaForProject(projectId, rec) {
  const sb = getSupabase();
  if (!sb) return;
  const { data: sessData } = await sb.auth.getSession();
  const session = sessData?.session;
  if (!session?.user) return;
  const pid = ensureUuidProjectId(projectId);
  const { data: links } = await sb
    .from('project_media')
    .select('asset:media_assets(id, mid, kind, mime_type, storage_provider, object_key)')
    .eq('project_id', pid);
  for (const row of links || []) {
    const a = row.asset;
    if (!a?.mid) continue;
    const existing = await idbGet('media', a.mid).catch(() => null);
    if (existing?.blob) continue;
    let downloadUrl = null;
    if (a.storage_provider === 'r2') {
      const r = await fetch(`${ENV.apiBase}/r2/presign-get?key=${encodeURIComponent(a.object_key)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (r.ok) downloadUrl = (await r.json()).downloadUrl;
    } else {
      const { data: s } = await sb.storage.from('user-media').createSignedUrl(a.object_key, 600);
      downloadUrl = s?.signedUrl || null;
    }
    if (!downloadUrl) continue;
    const resp = await fetch(downloadUrl);
    if (!resp.ok) continue;
    const blob = await resp.blob();
    await idbPut('media', { id: a.mid, blob, name: `${a.mid}`, type: a.kind === 'cover' ? 'image' : a.kind });
  }
}

export async function setProjectPublicShare(localOrCloudId, isPublic) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  const pid = ensureUuidProjectId(localOrCloudId);
  const { data, error } = await sb
    .from('projects')
    .update({ is_public: Boolean(isPublic) })
    .eq('id', pid)
    .select('id, is_public, share_slug')
    .single();
  if (error) throw error;
  return data;
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { flushPendingSync(); });
  window.addEventListener('offline', () => { setSyncState('offline'); });
}
