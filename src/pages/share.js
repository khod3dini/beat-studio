// Public read-only Share View (#/share/<slug> or /share/<slug>) with fork into user's Studio.
import { getSupabase } from '../auth/supabase.js';
import { t } from '../core/i18n.js';
import { esc, isValidSlug, safeThumb, validateProjectData } from '../core/validators.js';
import { ENV } from '../core/env.js';

export async function renderShareView(container, slug, { studio, onBack, onForked }) {
  container.innerHTML = `
    <nav class="bs-nav">
      <a class="bs-brand" id="sv-brand"><span class="brand-dot" aria-hidden="true"></span><span>${t('brand')}</span></a>
      <button class="b" id="sv-back" type="button">${t('backHome')}</button>
    </nav>
    <main class="sv-card" id="sv-body"><p class="hint">${t('shareLoading')}</p></main>
  `;
  container.querySelector('#sv-back').onclick = onBack;
  container.querySelector('#sv-brand').onclick = onBack;

  const body = container.querySelector('#sv-body');
  if (!isValidSlug(slug)) {
    body.innerHTML = `<p class="bs-err">${esc(t('shareNotFound'))}</p>`;
    return;
  }

  const sb = getSupabase();
  if (!sb) {
    body.innerHTML = `<p class="bs-err">${esc(t('authNotConfigured'))}</p>`;
    return;
  }

  const { data: shared, error } = await sb.rpc('get_shared_project', { p_slug: slug });
  if (error || !shared) {
    body.innerHTML = `<p class="bs-err">${esc(t('shareNotFound'))}</p>`;
    return;
  }

  const validated = validateProjectData({ ...shared.data, name: shared.title });
  if (!validated) {
    body.innerHTML = `<p class="bs-err">${esc(t('shareNotFound'))}</p>`;
    return;
  }

  let previewSrc = '';
  try {
    previewSrc = safeThumb(await studio.renderPreviewBlob(validated, 520));
  } catch (_) {}

  body.innerHTML = `
    <div class="row keep" style="justify-content:space-between;align-items:flex-start">
      <div>
        <h1 style="margin:0;font-size:22px">${esc(validated.name)}</h1>
        <p class="hint">${esc(t('shareBy'))} <b>${esc(shared.author_name || 'Creator')}</b></p>
      </div>
      <span class="sync-pill" data-state="synced">${esc(validated.P.length)} layers</span>
    </div>
    ${previewSrc ? `<img src="${previewSrc}" alt="${esc(validated.name)} preview">` : ''}
    <div class="row">
      <button class="big" id="sv-fork" type="button" style="flex:1">${t('shareOpenCopy')}</button>
    </div>
  `;

  body.querySelector('#sv-fork').onclick = async () => {
    const forkId = crypto.randomUUID();
    const copyRec = {
      ...validated,
      id: forkId,
      name: `${validated.name} (copy)`.slice(0, 120),
      updated: Date.now(),
      is_public: false,
      share_slug: null,
      // Strip owner-private media links; layout, palette, text, style, and markers fork cleanly.
      P: validated.P.map((p) => (p.type === 'video' || p.type === 'image' ? { ...p, mid: null } : p)),
      snd: [],
      cover: null,
      midi: null,
    };
    await studio.db.put('projects', copyRec);
    onForked?.(copyRec);
  };

  // Optional note: shared binary assets can be requested through /functions/v1/shared-asset-url when deployed.
  void ENV;
}
