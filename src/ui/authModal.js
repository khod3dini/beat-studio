// Auth modal: Email Sign In / Sign Up / Reset Password / Google & GitHub OAuth.
import { signInWithEmail, signUpWithEmail, signInWithOAuth, sendPasswordReset } from '../auth/supabase.js';
import { hasSupabaseConfig } from '../core/env.js';
import { t } from '../core/i18n.js';
import { esc } from '../core/validators.js';

export function createAuthModal(root, { onSuccess }) {
  const wrap = document.createElement('div');
  wrap.className = 'bs-modal';
  wrap.id = 'auth_md';
  wrap.hidden = true;
  root.appendChild(wrap);

  let mode = 'in'; // 'in' | 'up' | 'reset'

  function render() {
    const title = mode === 'in' ? t('authTitleIn') : mode === 'up' ? t('authTitleUp') : t('authTitleReset');
    wrap.innerHTML = `
      <div class="mc" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="row keep" style="justify-content:space-between">
          <h4 style="font-size:16px">${esc(title)}</h4>
          <button class="b" id="au-close" type="button" aria-label="Close">✕</button>
        </div>
        ${!hasSupabaseConfig() ? `<div class="bs-err">${esc(t('authNotConfigured'))}</div>` : ''}
        ${mode !== 'reset' ? `
          <div class="row">
            <button class="b" id="au-google" type="button" style="flex:1">${esc(t('continueGoogle'))}</button>
            <button class="b" id="au-github" type="button" style="flex:1">${esc(t('continueGitHub'))}</button>
          </div>
          <div class="bs-divider">${esc(t('orWithEmail'))}</div>
        ` : ''}
        <form id="au-form" style="display:grid;gap:10px">
          ${mode === 'up' ? `<input type="text" id="au-name" placeholder="${esc(t('displayName'))}" maxlength="80" autocomplete="name">` : ''}
          <input type="email" id="au-email" placeholder="${esc(t('email'))}" required autocomplete="email">
          ${mode !== 'reset' ? `<input type="password" id="au-pass" placeholder="${esc(t('password'))}" required minlength="6" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}">` : ''}
          <button class="big" type="submit" id="au-submit" style="width:100%">
            ${esc(mode === 'in' ? t('signIn') : mode === 'up' ? t('signUp') : t('sendReset'))}
          </button>
        </form>
        <div id="au-msg"></div>
        <div class="row keep" style="font-size:12.5px">
          ${mode === 'in' ? `
            <button class="b" id="au-to-reset" type="button" style="border:0;background:none;padding:0;color:var(--mut)">${esc(t('forgotPassword'))}</button>
            <button class="b" id="au-to-up" type="button" style="border:0;background:none;padding:0;color:var(--tint)">${esc(t('noAccount'))}</button>
          ` : `
            <button class="b" id="au-to-in" type="button" style="border:0;background:none;padding:0;color:var(--tint)">${esc(t('backToSignIn'))}</button>
          `}
        </div>
      </div>
    `;

    const msgEl = wrap.querySelector('#au-msg');
    const show = (txt, ok = false) => { msgEl.innerHTML = `<div class="${ok ? 'bs-ok' : 'bs-err'}">${esc(txt)}</div>`; };

    wrap.querySelector('#au-close').onclick = () => { wrap.hidden = true; };
    wrap.querySelector('#au-google')?.addEventListener('click', () => signInWithOAuth('google').catch((e) => show(e.message)));
    wrap.querySelector('#au-github')?.addEventListener('click', () => signInWithOAuth('github').catch((e) => show(e.message)));
    wrap.querySelector('#au-to-up')?.addEventListener('click', () => { mode = 'up'; render(); });
    wrap.querySelector('#au-to-in')?.addEventListener('click', () => { mode = 'in'; render(); });
    wrap.querySelector('#au-to-reset')?.addEventListener('click', () => { mode = 'reset'; render(); });

    wrap.querySelector('#au-form').onsubmit = async (e) => {
      e.preventDefault();
      const btn = wrap.querySelector('#au-submit');
      btn.disabled = true;
      const email = wrap.querySelector('#au-email').value.trim();
      const pass = wrap.querySelector('#au-pass')?.value || '';
      const name = wrap.querySelector('#au-name')?.value || '';
      try {
        if (mode === 'in') {
          const { data, error } = await signInWithEmail(email, pass);
          if (error) throw error;
          wrap.hidden = true;
          onSuccess?.(data.session);
        } else if (mode === 'up') {
          const { data, error } = await signUpWithEmail(email, pass, name);
          if (error) throw error;
          if (data.session) {
            wrap.hidden = true;
            onSuccess?.(data.session);
          } else {
            show(t('checkEmail'), true);
          }
        } else {
          const { error } = await sendPasswordReset(email);
          if (error) throw error;
          show(t('checkEmail'), true);
        }
      } catch (err) {
        show(err?.message || String(err));
      } finally {
        btn.disabled = false;
      }
    };
  }

  return {
    open(initialMode = 'in') {
      mode = initialMode;
      wrap.hidden = false;
      render();
    },
    close() { wrap.hidden = true; },
  };
}
