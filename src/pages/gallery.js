// Community Template Gallery (browse public Supabase templates, filter by category, fork safely).
import { getSupabase } from '../auth/supabase.js';
import { t } from '../core/i18n.js';
import { esc, safeThumb, validateTemplate } from '../core/validators.js';

const CATS = ['all', 'aero', 'metro', 'y2k', 'minimal', 'custom'];

export async function renderGallerySection(container, { studio, onUseTemplate }) {
  let activeCat = 'all';
  let rows = [];

  container.innerHTML = `
    <div class="sech"><h2>${t('communityTemplates')}</h2></div>
    <div class="cat-tabs" id="gal-cats">
      ${CATS.map((c) => `<button class="b ${c === 'all' ? 'on' : ''}" data-cat="${c}" type="button">${c === 'all' ? t('allCats') : esc(c)}</button>`).join('')}
    </div>
    <div class="cards" id="gal-cards"><p class="hint">…</p></div>
  `;

  const cardsEl = container.querySelector('#gal-cards');

  async function load() {
    const sb = getSupabase();
    if (!sb) {
      cardsEl.innerHTML = `<p class="hint">${esc(t('authNotConfigured'))}</p>`;
      return;
    }
    let q = sb
      .from('templates')
      .select('id, title, category, data, forks_count, created_at')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(24);
    if (activeCat !== 'all') q = q.eq('category', activeCat);
    const { data, error } = await q;
    if (error) {
      cardsEl.innerHTML = `<p class="hint">${esc(error.message)}</p>`;
      return;
    }
    rows = data || [];
    if (!rows.length) {
      cardsEl.innerHTML = `<p class="hint">—</p>`;
      return;
    }
    cardsEl.innerHTML = rows.map((r) => {
      let thumb = '';
      try {
        const tp = validateTemplate({ ...r.data, name: r.title });
        thumb = safeThumb(studio.renderTemplateThumb({ ...tp, id: 'gal-' + r.id }));
      } catch (_) {}
      return `<div class="card" data-gid="${esc(r.id)}">
        <img src="${thumb}" alt="">
        <div class="cm"><b>${esc(r.title)}</b><small>${esc(r.category)} · ${Number(r.forks_count) || 0} forks</small></div>
      </div>`;
    }).join('');
  }

  container.querySelector('#gal-cats').onclick = (e) => {
    const b = e.target.closest('button[data-cat]');
    if (!b) return;
    activeCat = b.dataset.cat;
    container.querySelectorAll('#gal-cats button').forEach((x) => x.classList.toggle('on', x === b));
    load();
  };

  cardsEl.onclick = async (e) => {
    const card = e.target.closest('.card[data-gid]');
    if (!card) return;
    const row = rows.find((x) => x.id === card.dataset.gid);
    if (!row) return;
    try {
      const tp = validateTemplate({ ...row.data, name: row.title });
      const sb = getSupabase();
      sb?.rpc('increment_template_forks', { p_template_id: row.id }).catch(() => {});
      onUseTemplate?.(tp);
    } catch (err) {
      studio.toast('Invalid template: ' + (err?.message || err));
    }
  };

  await load();
}
