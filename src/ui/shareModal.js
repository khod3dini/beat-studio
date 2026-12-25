// Share Project modal: toggle public read-only link and copy URL.
import { t } from '../core/i18n.js';
import { esc } from '../core/validators.js';
import { setProjectPublicShare, pushProjectToCloud } from '../storage/sync.js';

export function createShareModal(root, { getSession, studio }) {
  const wrap = document.createElement('div');
  wrap.className = 'bs-modal';
  wrap.id = 'sh_md';
  wrap.hidden = true;
  root.appendChild(wrap);

  async function open() {
    const session = await getSession();
    const rec = studio.getCurrentProjectSnapshot();
    if (!rec) { studio.toast('Open a project first.'); return; }
    if (!session?.user) { studio.toast(t('signIn') + ' to share a public link.'); return; }

    wrap.hidden = false;
    wrap.innerHTML = `
      <div class="mc" role="dialog" aria-modal="true" aria-label="${esc(t('shareTitle'))}">
        <div class="row keep" style="justify-content:space-between">
          <h4 style="font-size:16px">${esc(t('shareTitle'))}</h4>
          <button class="b" id="sh-close" type="button" aria-label="Close">✕</button>
        </div>
        <label class="tg">${esc(t('shareEnable'))}<input type="checkbox" id="sh-toggle"></label>
        <div id="sh-link-box" hidden style="display:grid;gap:8px">
          <input type="text" id="sh-url" readonly>
          <button class="b p full" id="sh-copy" type="button">${esc(t('shareCopy'))}</button>
        </div>
        <div id="sh-msg" class="hint">Syncing project…</div>
      </div>
    `;
    wrap.querySelector('#sh-close').onclick = () => { wrap.hidden = true; };

    const msgEl = wrap.querySelector('#sh-msg');
    const toggle = wrap.querySelector('#sh-toggle');
    const box = wrap.querySelector('#sh-link-box');
    const urlInput = wrap.querySelector('#sh-url');

    try {
      await pushProjectToCloud(rec, studio.getMediaMap());
      msgEl.textContent = '';
    } catch (e) {
      msgEl.innerHTML = `<span class="bs-err">${esc(e?.message || String(e))}</span>`;
    }

    const showUrl = (slug) => {
      if (!slug) { box.hidden = true; return; }
      const base = (import.meta.env?.VITE_BASE_PATH || '/').replace(/\/?$/, '/');
      const url = base === '/' ? `${window.location.origin}/share/${slug}` : `${window.location.origin}${base}#/share/${slug}`;
      urlInput.value = url;
      box.hidden = false;
    };

    toggle.onchange = async () => {
      toggle.disabled = true;
      try {
        const res = await setProjectPublicShare(rec.id, toggle.checked);
        showUrl(res.is_public ? res.share_slug : null);
      } catch (e) {
        msgEl.innerHTML = `<span class="bs-err">${esc(e?.message || String(e))}</span>`;
      } finally {
        toggle.disabled = false;
      }
    };

    wrap.querySelector('#sh-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(urlInput.value);
        studio.toast(t('shareCopied'));
      } catch (_) {
        urlInput.select();
        document.execCommand('copy');
        studio.toast(t('shareCopied'));
      }
    };
  }

  return { open, close: () => { wrap.hidden = true; } };
}
