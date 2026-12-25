// Feedback / bug report modal (authenticated inserts directly via RLS; guests submit via Edge Function).
import { getSupabase } from '../auth/supabase.js';
import { ENV } from '../core/env.js';
import { t, getLocale } from '../core/i18n.js';
import { esc, sanitizeDiagnostics } from '../core/validators.js';

export function createFeedbackModal(root) {
  const wrap = document.createElement('div');
  wrap.className = 'bs-modal';
  wrap.id = 'fb_md';
  wrap.hidden = true;
  root.appendChild(wrap);

  function render() {
    wrap.innerHTML = `
      <div class="mc" role="dialog" aria-modal="true" aria-label="${esc(t('feedbackTitle'))}">
        <div class="row keep" style="justify-content:space-between">
          <h4 style="font-size:16px">${esc(t('feedbackTitle'))}</h4>
          <button class="b" id="fb-close" type="button" aria-label="Close">✕</button>
        </div>
        <form id="fb-form" style="display:grid;gap:10px">
          <label class="row keep">${esc(t('feedbackCat'))}
            <select id="fb-cat">
              <option value="bug">${esc(t('feedbackBug'))}</option>
              <option value="feature">${esc(t('feedbackFeature'))}</option>
              <option value="other">${esc(t('feedbackOther'))}</option>
            </select>
          </label>
          <textarea id="fb-msg" rows="4" minlength="5" maxlength="2000" required placeholder="${esc(t('feedbackMsg'))}"></textarea>
          <label class="tg" style="font-size:12px">${esc(t('feedbackDiag'))}<input type="checkbox" id="fb-diag"></label>
          <button class="b p full" type="submit" id="fb-send">${esc(t('feedbackSend'))}</button>
        </form>
        <div id="fb-status"></div>
      </div>
    `;
    wrap.querySelector('#fb-close').onclick = () => { wrap.hidden = true; };
    wrap.querySelector('#fb-form').onsubmit = async (e) => {
      e.preventDefault();
      const status = wrap.querySelector('#fb-status');
      const btn = wrap.querySelector('#fb-send');
      btn.disabled = true;
      const category = wrap.querySelector('#fb-cat').value;
      const message = wrap.querySelector('#fb-msg').value.trim();
      const diagnostics = wrap.querySelector('#fb-diag').checked
        ? sanitizeDiagnostics({
            appVersion: ENV.appVersion,
            locale: getLocale(),
            webCodecs: !!(window.VideoEncoder && window.AudioEncoder),
            mediaRecorder: !!window.MediaRecorder,
            viewport: `${window.innerWidth}x${window.innerHeight}`,
            userAgent: navigator.userAgent,
          })
        : null;
      try {
        const sb = getSupabase();
        if (!sb) throw new Error(t('authNotConfigured'));
        const { data: s } = await sb.auth.getSession();
        if (s?.session?.user) {
          const { error } = await sb.from('feedback').insert({
            user_id: s.session.user.id,
            category,
            message,
            diagnostics,
          });
          if (error) throw error;
        } else {
          const { error } = await sb.functions.invoke('feedback-submit', {
            body: { category, message, diagnostics },
          });
          if (error) throw error;
        }
        status.innerHTML = `<div class="bs-ok">${esc(t('feedbackThanks'))}</div>`;
        wrap.querySelector('#fb-msg').value = '';
      } catch (err) {
        status.innerHTML = `<div class="bs-err">${esc(err?.message || String(err))}</div>`;
      } finally {
        btn.disabled = false;
      }
    };
  }

  return {
    open() { wrap.hidden = false; render(); },
    close() { wrap.hidden = true; },
  };
}
