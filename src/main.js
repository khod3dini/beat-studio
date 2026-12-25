// Beat Studio v2 entry point: wires styles, i18n, Landing/Home/Editor/Share/Legal routes,
// Auth, Cloud Sync, Community Gallery, Feedback, Observability, and PWA Service Worker.
import './styles/base.css';
import './styles/editor.css';
import './styles/timeline.css';
import './styles/responsive.css';
import './styles/app.css';

import { EDITOR_HTML } from './ui/editorMarkup.js';
import { initBeatStudio } from './editor/studioEngine.js';
import { ENV } from './core/env.js';
import { t, getLocale, setLocale, applyLocaleToDom } from './core/i18n.js';
import { initObservability, reportError, trackEvent } from './core/observability.js';
import { getSupabase, onAuthChange, getCurrentSession } from './auth/supabase.js';
import { createMigrationModal } from './auth/migration.js';
import { scheduleProjectSync, deleteProjectFromCloud, onSyncStatus, flushPendingSync, ensureCloudMediaForProject } from './storage/sync.js';
import { searchStockMediaProxy } from './autoedit/proxy.js';
import { renderLanding } from './pages/landing.js';
import { renderLegal } from './pages/legal.js';
import { renderShareView } from './pages/share.js';
import { renderGallerySection } from './pages/gallery.js';
import { createAccountModal } from './pages/account.js';
import { createAuthModal } from './ui/authModal.js';
import { createFeedbackModal } from './ui/feedbackModal.js';
import { createShareModal } from './ui/shareModal.js';
import { esc } from './core/validators.js';

initObservability();
applyLocaleToDom();

const root = document.getElementById('root') || document.body;

// Create top-level app views alongside verified editor markup
const landingEl = document.createElement('div');
landingEl.id = 'landing';
landingEl.hidden = true;

const shareEl = document.createElement('div');
shareEl.id = 'share-view';
shareEl.hidden = true;

const legalEl = document.createElement('div');
legalEl.id = 'legal-view';
legalEl.hidden = true;

const swBanner = document.createElement('div');
swBanner.id = 'sw-banner';
swBanner.hidden = true;

const sessBanner = document.createElement('div');
sessBanner.id = 'sess-banner';
sessBanner.hidden = true;

root.innerHTML = EDITOR_HTML;
root.appendChild(landingEl);
root.appendChild(shareEl);
root.appendChild(legalEl);
root.appendChild(swBanner);
root.appendChild(sessBanner);

// Inject "Use my own API key" opt-in checkbox inside Auto Edit tab (keeps proxy as secure default)
const aeKeyInput = document.getElementById('aek');
if (aeKeyInput) {
  const byoLabel = document.createElement('label');
  byoLabel.className = 'tg';
  byoLabel.id = 'aebyor';
  byoLabel.innerHTML = `Use my own API key (optional)<input type="checkbox" id="aebyo">`;
  aeKeyInput.insertAdjacentElement('beforebegin', byoLabel);
}

// Add Sync status pill + Share + Account buttons into Editor top bar
const topBar = document.getElementById('top');
const xoBtn = document.getElementById('xo');
const syncPill = document.createElement('button');
syncPill.type = 'button';
syncPill.className = 'sync-pill';
syncPill.id = 'sync-pill';
syncPill.dataset.state = 'local';
syncPill.innerHTML = `<span class="bs-dot" aria-hidden="true"></span><span class="sp-txt">${esc(t('syncLocal'))}</span>`;
syncPill.title = 'Cloud sync status';
syncPill.onclick = () => flushPendingSync();

const shareBtn = document.createElement('button');
shareBtn.type = 'button';
shareBtn.className = 'tbtn';
shareBtn.id = 'bs-share';
shareBtn.setAttribute('aria-label', t('share'));
shareBtn.innerHTML = `<span class="t">${esc(t('share'))}</span><span class="tm-mob">↗</span>`;

const acctTopBtn = document.createElement('button');
acctTopBtn.type = 'button';
acctTopBtn.className = 'tbtn';
acctTopBtn.id = 'bs-acct-top';
acctTopBtn.textContent = t('signIn');

if (topBar && xoBtn) {
  topBar.insertBefore(syncPill, xoBtn);
  topBar.insertBefore(shareBtn, xoBtn);
  topBar.insertBefore(acctTopBtn, xoBtn);
}

// Add Account, Language, Feedback, Gallery & Legal links to Home screen
const homeHero = document.querySelector('#home .hero');
const homeActions = document.createElement('div');
homeActions.className = 'home-bar';
homeActions.innerHTML = `
  <button class="b" id="h-lang" type="button">${esc(t('langSwitch'))}</button>
  <button class="b" id="h-fb" type="button">${esc(t('feedback'))}</button>
  <button class="b" id="h-acct" type="button">${esc(t('signIn'))}</button>
`;
const hnBtn = document.getElementById('hn');
if (homeHero && hnBtn) {
  homeActions.appendChild(hnBtn);
  homeHero.appendChild(homeActions);
}

const hw = document.querySelector('#home .hw');
const gallerySec = document.createElement('section');
gallerySec.id = 'h-gallery';
const homeFooter = document.createElement('footer');
homeFooter.className = 'ld-footer';
homeFooter.innerHTML = `
  <span>© ${new Date().getFullYear()} ${esc(t('brand'))} · v${esc(ENV.appVersion)}</span>
  <div class="bs-nav-actions">
    <a id="h-landing">Overview</a>
    <a id="h-privacy">${esc(t('privacy'))}</a>
    <a id="h-terms">${esc(t('terms'))}</a>
  </div>
`;
if (hw) {
  hw.appendChild(gallerySec);
  hw.appendChild(homeFooter);
}

let activeSession = null;

// Initialize verified Beat Studio core editor engine with full-stack hooks
const studio = initBeatStudio({
  onError: (err, ctx) => reportError(err, ctx),
  onProjectSaved: (rec, mediaMap) => {
    if (activeSession?.user) scheduleProjectSync(rec, mediaMap);
    trackEvent('project_saved');
  },
  onProjectDeleted: (id) => {
    if (activeSession?.user) deleteProjectFromCloud(id);
  },
  onTemplateSaved: async (tp) => {
    const sb = getSupabase();
    if (!sb || !activeSession?.user) return;
    try {
      await sb.from('templates').insert({
        owner_id: activeSession.user.id,
        title: String(tp.name || 'Template').slice(0, 80),
        category: 'custom',
        data: { asp: tp.asp, pal: tp.pal, night: tp.night, O: tp.O, P: tp.P },
        is_public: false,
      });
    } catch (_) {}
  },
  searchMedia: (prov, q, page, o, target) => searchStockMediaProxy(prov, q, page, o, target),
  getMaxExportRes: () => 3840, // Enforced client/server per plan when billing enabled
});

// Modals
const migration = createMigrationModal(root);
const authModal = createAuthModal(root, {
  onSuccess: async (session) => {
    activeSession = session;
    sessBanner.hidden = true;
    updateAuthButtons();
    await migration.maybeOffer(studio);
    goHome();
  },
});
const accountModal = createAccountModal(root, {
  onSignedOut: () => {
    activeSession = null;
    updateAuthButtons();
    studio.refreshHome();
  },
  onLocaleChanged: () => applyLocaleUI(),
});
const feedbackModal = createFeedbackModal(root);
const shareModal = createShareModal(root, { getSession: getCurrentSession, studio });

function updateAuthButtons() {
  const label = activeSession?.user
    ? (activeSession.user.user_metadata?.full_name || activeSession.user.email?.split('@')[0] || t('account'))
    : t('signIn');
  const hBtn = document.getElementById('h-acct');
  if (hBtn) hBtn.textContent = label;
  if (acctTopBtn) acctTopBtn.textContent = label;
}

function applyLocaleUI() {
  applyLocaleToDom();
  const hLang = document.getElementById('h-lang');
  if (hLang) hLang.textContent = t('langSwitch');
  const hFb = document.getElementById('h-fb');
  if (hFb) hFb.textContent = t('feedback');
  updateAuthButtons();
}

onSyncStatus((state, err) => {
  syncPill.dataset.state = state;
  const labelMap = {
    local: t('syncLocal'),
    syncing: t('syncing'),
    synced: t('synced'),
    offline: t('syncOffline'),
    error: t('syncError'),
  };
  syncPill.querySelector('.sp-txt').textContent = labelMap[state] || t('syncLocal');
  syncPill.title = err || labelMap[state] || '';
});

// Wire top/home buttons
shareBtn.onclick = () => shareModal.open();
acctTopBtn.onclick = () => (activeSession?.user ? accountModal.open(activeSession) : authModal.open('in'));
document.getElementById('h-acct')?.addEventListener('click', () => (activeSession?.user ? accountModal.open(activeSession) : authModal.open('in')));
document.getElementById('h-fb')?.addEventListener('click', () => feedbackModal.open());
document.getElementById('h-lang')?.addEventListener('click', () => {
  setLocale(getLocale() === 'en' ? 'fa' : 'en');
  applyLocaleUI();
});
document.getElementById('h-privacy')?.addEventListener('click', () => navigate('/privacy'));
document.getElementById('h-terms')?.addEventListener('click', () => navigate('/terms'));
document.getElementById('h-landing')?.addEventListener('click', () => navigate('/welcome'));

// Ensure clicking a synced project fetches missing cloud media lazily before opening
const hpContainer = document.getElementById('hp');
if (hpContainer) {
  hpContainer.addEventListener('click', async (e) => {
    const card = e.target.closest('.card[data-id]');
    if (!card || e.target.dataset.act === 'delp' || !activeSession?.user) return;
    try {
      const rec = await studio.db.get('projects', card.dataset.id);
      if (rec) await ensureCloudMediaForProject(rec.id, rec);
    } catch (_) {}
  }, true);
}

// Lightweight client router (supports real paths on Cloudflare Workers + hash links)
function clearViews() {
  document.body.classList.remove('view-landing', 'view-share', 'view-legal');
  landingEl.hidden = true;
  shareEl.hidden = true;
  legalEl.hidden = true;
  document.getElementById('st')?.classList.remove('show');
}

function appPath(sub) {
  const base = ENV.basePath.replace(/\/?$/, '/');
  return `${base}${sub.replace(/^\/+/, '')}`;
}

function relPath(pathname) {
  const base = ENV.basePath.replace(/\/+$/, '');
  if (base && base !== '/' && pathname.startsWith(base)) {
    return '/' + pathname.slice(base.length).replace(/^\/+/, '');
  }
  return pathname || '/';
}

function goHome() {
  clearViews();
  try { localStorage.setItem('bs_seen_landing', '1'); } catch (_) {}
  const target = ENV.basePath.replace(/\/?$/, '/');
  if (window.location.pathname !== target || window.location.hash) {
    history.replaceState(null, '', target);
  }
  studio.refreshHome();
  renderGallerySection(gallerySec, {
    studio,
    onUseTemplate: (tp) => studio.createFromTemplate(tp),
  }).catch(() => {});
}

function navigate(sub) {
  const target = ENV.basePath === '/' ? sub : appPath(`#/${sub.replace(/^\/+/, '')}`);
  history.pushState(null, '', target);
  route();
}

function route() {
  const path = relPath(window.location.pathname);
  const hash = window.location.hash || '';
  clearViews();

  if (path === '/privacy' || hash === '#/privacy') {
    document.body.classList.add('view-legal');
    legalEl.hidden = false;
    renderLegal(legalEl, 'privacy', goHome);
    return;
  }
  if (path === '/terms' || hash === '#/terms') {
    document.body.classList.add('view-legal');
    legalEl.hidden = false;
    renderLegal(legalEl, 'terms', goHome);
    return;
  }
  const shareMatch = /^\/share\/([^/?#]+)/.exec(path) || /^#\/share\/([^/?#]+)/.exec(hash);
  if (shareMatch) {
    document.body.classList.add('view-share');
    shareEl.hidden = false;
    renderShareView(shareEl, shareMatch[1], {
      studio,
      onBack: goHome,
      onForked: async (copyRec) => {
        goHome();
        await studio.openProjectRecord(copyRec);
        studio.toast('Copied into your Studio ✓');
      },
    });
    return;
  }
  const seenLanding = (() => {
    try { return localStorage.getItem('bs_seen_landing') === '1'; } catch (_) { return false; }
  })();
  if (path === '/welcome' || hash === '#/welcome' || (!seenLanding && !activeSession?.user && !studio.isEditing())) {
    document.body.classList.add('view-landing');
    landingEl.hidden = false;
    renderLanding(landingEl, {
      onStartFree: () => goHome(),
      onSignIn: (m) => authModal.open(m),
      onOpenLegal: (kind) => navigate('/' + kind),
      onLangToggle: () => {
        applyLocaleUI();
        route();
      },
    });
    return;
  }
  goHome();
}

window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);

// Escape closes our extra modals cleanly too
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    authModal.close();
    accountModal.close();
    feedbackModal.close();
    shareModal.close();
  }
});

// Boot auth state then render initial route
onAuthChange((event, session) => {
  const prev = activeSession;
  activeSession = session;
  updateAuthButtons();
  if (event === 'SIGNED_OUT' && prev?.user) {
    sessBanner.innerHTML = `<span>${esc(t('sessionExpired'))}</span><button class="b" id="sess-in" type="button">${esc(t('signIn'))}</button>`;
    sessBanner.hidden = false;
    sessBanner.querySelector('#sess-in').onclick = () => { sessBanner.hidden = true; authModal.open('in'); };
  }
  if (event === 'PASSWORD_RECOVERY') {
    authModal.open('reset');
  }
});

getCurrentSession().then((session) => {
  activeSession = session;
  updateAuthButtons();
  route();
});

// Register PWA Service Worker with clean update banner
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${ENV.basePath}sw.js`).then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            swBanner.innerHTML = `<span>${esc(t('updateAvail'))}</span><button class="b p" id="sw-reload" type="button">${esc(t('reload'))}</button>`;
            swBanner.hidden = false;
            swBanner.querySelector('#sw-reload').onclick = () => {
              nw.postMessage('SKIP_WAITING');
              window.location.reload();
            };
          }
        });
      });
    }).catch(() => {});
  });
}
