// Account & Storage settings modal (profile edit, avatar upload, locale toggle, quota meter, JSON export, account deletion).
import { getSupabase, fetchProfile, updateProfile, signOut } from '../auth/supabase.js';
import { t, getLocale, setLocale } from '../core/i18n.js';
import { esc, formatBytes } from '../core/validators.js';
import { idbAll } from '../storage/idb.js';

export function createAccountModal(root, { onSignedOut, onLocaleChanged }) {
  const wrap = document.createElement('div');
  wrap.className = 'bs-modal';
  wrap.id = 'acc_md';
  wrap.hidden = true;
  root.appendChild(wrap);

  let currentSession = null;
  let currentProfile = null;

  async function render() {
    if (!currentSession?.user) { wrap.hidden = true; return; }
    const user = currentSession.user;
    try { currentProfile = await fetchProfile(user.id); } catch (_) { currentProfile = null; }
    const p = currentProfile || { display_name: user.email?.split('@')[0] || '', plan: 'free', storage_used_bytes: 0, storage_quota_bytes: 262144000, locale: getLocale() };
    const pct = p.storage_quota_bytes > 0 ? Math.min(100, Math.round((p.storage_used_bytes / p.storage_quota_bytes) * 100)) : 0;

    let avatarUrl = '';
    if (p.avatar_path) {
      const sb = getSupabase();
      const { data } = await sb.storage.from('thumbs').createSignedUrl(p.avatar_path, 3600);
      avatarUrl = data?.signedUrl || '';
    }

    wrap.innerHTML = `
      <div class="mc" role="dialog" aria-modal="true" aria-label="${esc(t('profileTitle'))}">
        <div class="row keep" style="justify-content:space-between">
          <h4 style="font-size:16px">${esc(t('profileTitle'))}</h4>
          <button class="b" id="acc-close" type="button" aria-label="Close">✕</button>
        </div>
        <div class="row keep">
          ${avatarUrl
            ? `<img class="avatar-preview" src="${esc(avatarUrl)}" alt="Avatar">`
            : `<div class="avatar-preview">${esc((p.display_name || user.email || 'U')[0].toUpperCase())}</div>`}
          <div style="flex:1;min-width:0">
            <b style="display:block;overflow:hidden;text-overflow:ellipsis">${esc(p.display_name || 'Creator')}</b>
            <small class="hint">${esc(user.email || '')} · ${esc(String(p.plan || 'free').toUpperCase())}</small>
          </div>
          <label class="b up" style="min-height:30px;padding:0 10px">Avatar<input type="file" id="acc-av" accept="image/png,image/jpeg,image/webp"></label>
        </div>
        <label style="display:grid;gap:4px">${esc(t('displayName'))}
          <input type="text" id="acc-name" maxlength="80" value="${esc(p.display_name || '')}">
        </label>
        <div class="row keep">
          <span>${esc(t('storageUsed'))}</span>
          <small class="hint">${esc(formatBytes(p.storage_used_bytes))} / ${esc(formatBytes(p.storage_quota_bytes))} (${pct}%)</small>
        </div>
        <div class="quota-bar"><i style="width:${pct}%"></i></div>
        <div class="row">
          <button class="b p" id="acc-save" type="button" style="flex:1">${esc(t('saveProfile'))}</button>
          <button class="b" id="acc-lang" type="button">${esc(t('langSwitch'))}</button>
        </div>
        <div class="row">
          <button class="b" id="acc-export" type="button" style="flex:1">${esc(t('exportData'))}</button>
          <button class="b" id="acc-out" type="button">${esc(t('signOut'))}</button>
        </div>
        <details class="acc">
          <summary style="color:#b91c1c">${esc(t('deleteAccount'))}</summary>
          <div class="acc-b">
            <p class="hint">${esc(t('deleteAccountWarn'))}</p>
            <input type="text" id="acc-del-txt" placeholder="DELETE">
            <button class="b danger-btn full" id="acc-del-go" type="button">${esc(t('deleteAccount'))}</button>
          </div>
        </details>
        <div id="acc-msg"></div>
      </div>
    `;

    const msgEl = wrap.querySelector('#acc-msg');
    const showMsg = (txt, ok = true) => { msgEl.innerHTML = `<div class="${ok ? 'bs-ok' : 'bs-err'}">${esc(txt)}</div>`; };

    wrap.querySelector('#acc-close').onclick = () => { wrap.hidden = true; };
    wrap.querySelector('#acc-save').onclick = async () => {
      try {
        await updateProfile(user.id, { display_name: wrap.querySelector('#acc-name').value });
        showMsg('Saved ✓', true);
      } catch (e) { showMsg(e?.message || String(e), false); }
    };
    wrap.querySelector('#acc-lang').onclick = async () => {
      const next = getLocale() === 'en' ? 'fa' : 'en';
      setLocale(next);
      try { await updateProfile(user.id, { locale: next }); } catch (_) {}
      onLocaleChanged?.(next);
      render();
    };
    wrap.querySelector('#acc-av').onchange = async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > 1500000) { showMsg('Avatar must be under 1.5 MB.', false); return; }
      try {
        const sb = getSupabase();
        const ext = f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `${user.id}/avatar.${ext}`;
        const { error: upErr } = await sb.storage.from('thumbs').upload(path, f, { contentType: f.type, upsert: true });
        if (upErr) throw upErr;
        await updateProfile(user.id, { avatar_path: path });
        render();
      } catch (err) { showMsg(err?.message || String(err), false); }
    };
    wrap.querySelector('#acc-export').onclick = async () => {
      const sb = getSupabase();
      const { data: cloudProjects } = await sb.from('projects').select('id,title,data,is_public,share_slug,created_at,updated_at');
      const localProjects = await idbAll('projects').catch(() => []);
      const bundle = {
        exportedAt: new Date().toISOString(),
        profile: currentProfile,
        cloudProjects: cloudProjects || [],
        localProjects: localProjects.map((x) => ({ ...x, thumb: undefined })),
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'beat-studio-data.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
    };
    wrap.querySelector('#acc-out').onclick = async () => {
      await signOut();
      wrap.hidden = true;
      onSignedOut?.();
    };
    wrap.querySelector('#acc-del-go').onclick = async () => {
      if (wrap.querySelector('#acc-del-txt').value.trim() !== 'DELETE') {
        showMsg(t('deleteAccountWarn'), false);
        return;
      }
      try {
        const sb = getSupabase();
        const { error } = await sb.functions.invoke('delete-account', { body: { confirm: 'DELETE' } });
        if (error) throw error;
        await signOut();
        wrap.hidden = true;
        onSignedOut?.();
      } catch (e) {
        showMsg(e?.message || 'Delete failed', false);
      }
    };
  }

  return {
    open(session) {
      currentSession = session;
      wrap.hidden = false;
      render();
    },
    close() { wrap.hidden = true; },
  };
}
