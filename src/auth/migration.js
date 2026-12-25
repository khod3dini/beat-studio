// Non-destructive Guest -> Account migration modal (sync local IndexedDB projects into user's Supabase account).
import { t } from '../core/i18n.js';
import { esc } from '../core/validators.js';
import { idbAll } from '../storage/idb.js';
import { pushProjectToCloud, pullCloudProjectsToLocal } from '../storage/sync.js';

export function createMigrationModal(root) {
  const wrap = document.createElement('div');
  wrap.className = 'bs-modal';
  wrap.id = 'mig_md';
  wrap.hidden = true;
  root.appendChild(wrap);

  async function maybeOffer(studio) {
    const locals = await idbAll('projects').catch(() => []);
    if (!locals.length) {
      await pullCloudProjectsToLocal().catch(() => {});
      await studio.refreshHome();
      return;
    }
    wrap.hidden = false;
    wrap.innerHTML = `
      <div class="mc" role="dialog" aria-modal="true" aria-label="${esc(t('migrateTitle'))}">
        <h4 style="font-size:16px">${esc(t('migrateTitle'))}</h4>
        <p class="hint">${esc(t('migrateBody'))} (${locals.length})</p>
        <div id="mig-msg"></div>
        <div class="row">
          <button class="b p" id="mig-sync" type="button" style="flex:1">${esc(t('migrateSync'))}</button>
          <button class="b" id="mig-skip" type="button">${esc(t('migrateKeepLocal'))}</button>
        </div>
      </div>
    `;
    wrap.querySelector('#mig-skip').onclick = async () => {
      wrap.hidden = true;
      await pullCloudProjectsToLocal().catch(() => {});
      await studio.refreshHome();
    };
    wrap.querySelector('#mig-sync').onclick = async () => {
      const btn = wrap.querySelector('#mig-sync');
      btn.disabled = true;
      const msgEl = wrap.querySelector('#mig-msg');
      let ok = 0;
      for (const rec of locals) {
        try {
          await pushProjectToCloud(rec, {});
          ok++;
        } catch (err) {
          msgEl.innerHTML = `<div class="bs-err">${esc(err?.message || String(err))}</div>`;
        }
      }
      await pullCloudProjectsToLocal().catch(() => {});
      await studio.refreshHome();
      studio.toast(`Synced ${ok}/${locals.length} local projects ✓`);
      wrap.hidden = true;
    };
  }

  return { maybeOffer };
}
