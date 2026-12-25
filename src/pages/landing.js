// Minimal marketing Landing view shown to first-time guests (returning users or logged-in users jump straight to Home/Editor).
import { t, getLocale, setLocale } from '../core/i18n.js';
import { ENV } from '../core/env.js';

export function renderLanding(container, { onStartFree, onSignIn, onOpenLegal, onLangToggle }) {
  const loc = getLocale();
  const bars = [26, 48, 86, 62, 100, 74, 42, 90, 56, 78, 34, 68, 94, 48, 72, 30]
    .map((h) => `<i style="height:${h}%"></i>`)
    .join('');

  container.innerHTML = `
    <nav class="bs-nav" aria-label="Primary">
      <a class="bs-brand" id="ld-brand"><span class="brand-dot" aria-hidden="true"></span><span>${t('brand')}</span></a>
      <div class="bs-nav-actions">
        <button class="b" id="ld-lang" type="button" aria-label="Switch language">${t('langSwitch')}</button>
        <button class="b" id="ld-signin" type="button">${t('signIn')}</button>
        <button class="b p" id="ld-start-nav" type="button">${t('openStudio')}</button>
      </div>
    </nav>
    <main class="ld-wrap">
      <section class="ld-hero">
        <div>
          <h1>${t('heroTitle')}</h1>
          <p>${t('heroSubtitle')}</p>
          <div class="ld-cta">
            <button class="big" id="ld-start" type="button">${t('startFree')}</button>
            <button class="b" id="ld-signup" type="button" style="height:40px;padding:0 18px">${t('signUp')}</button>
          </div>
          <p class="hint" style="margin-top:12px">${t('footerNote')}</p>
        </div>
        <div class="ld-preview" aria-hidden="true">
          <div class="ld-bars">${bars}</div>
          <div class="ld-tracks">
            <span style="background:rgba(125,42,232,.22);width:88%"></span>
            <span style="background:rgba(232,116,42,.28);width:72%;margin-left:14%"></span>
            <span style="background:rgba(26,163,122,.28);width:94%"></span>
            <span style="background:rgba(45,123,232,.32);width:100%"></span>
          </div>
        </div>
      </section>

      <section class="ld-grid" aria-label="Features">
        <article class="ld-card"><h3>${t('featTimeline')}</h3><p>${t('featTimelineDesc')}</p></article>
        <article class="ld-card"><h3>${t('featMidi')}</h3><p>${t('featMidiDesc')}</p></article>
        <article class="ld-card"><h3>${t('featExport')}</h3><p>${t('featExportDesc')}</p></article>
        <article class="ld-card"><h3>${t('featCloud')}</h3><p>${t('featCloudDesc')}</p></article>
        <article class="ld-card"><h3>${t('featAutoEdit')}</h3><p>${t('featAutoEditDesc')}</p></article>
        <article class="ld-card"><h3>${t('featShare')}</h3><p>${t('featShareDesc')}</p></article>
      </section>

      ${ENV.enableBilling ? `
      <section class="ld-card" aria-label="${t('pricingHeading')}">
        <h3 style="font-size:17px">${t('pricingHeading')}</h3>
        <p>${t('pricingFree')}</p>
        <p>${t('pricingPro')}</p>
      </section>` : ''}

      <footer class="ld-footer">
        <span>© ${new Date().getFullYear()} ${t('brand')} · v${ENV.appVersion}</span>
        <div class="bs-nav-actions">
          <a id="ld-privacy">${t('privacy')}</a>
          <a id="ld-terms">${t('terms')}</a>
          <a href="https://github.com/khod3dini/beat-studio" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </footer>
    </main>
  `;

  container.querySelector('#ld-start').onclick = onStartFree;
  container.querySelector('#ld-start-nav').onclick = onStartFree;
  container.querySelector('#ld-signin').onclick = () => onSignIn('in');
  container.querySelector('#ld-signup').onclick = () => onSignIn('up');
  container.querySelector('#ld-privacy').onclick = () => onOpenLegal('privacy');
  container.querySelector('#ld-terms').onclick = () => onOpenLegal('terms');
  container.querySelector('#ld-lang').onclick = () => {
    setLocale(loc === 'en' ? 'fa' : 'en');
    onLangToggle?.();
  };
}
