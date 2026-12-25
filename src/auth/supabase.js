// Supabase Auth client singleton (publishable key ONLY, PKCE flow, session persistence).
import { createClient } from '@supabase/supabase-js';
import { ENV, hasSupabaseConfig } from '../core/env.js';

let client = null;
const authListeners = new Set();

export function getSupabase() {
  if (client) return client;
  if (!hasSupabaseConfig()) return null;
  client = createClient(ENV.supabaseUrl, ENV.supabasePublishableKey, {
    auth: {
      flowType: 'pkce',
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'beat-studio-auth',
    },
  });
  client.auth.onAuthStateChange((event, session) => {
    authListeners.forEach((fn) => {
      try { fn(event, session); } catch (_) {}
    });
  });
  return client;
}

export function onAuthChange(fn) {
  authListeners.add(fn);
  return () => authListeners.delete(fn);
}

export async function getCurrentSession() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.auth.getSession();
  if (error) return null;
  return data?.session || null;
}

export async function getRedirectUrl() {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${ENV.basePath}`;
}

export async function signUpWithEmail(email, password, displayName) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  return sb.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await getRedirectUrl(),
      data: { full_name: String(displayName || '').trim().slice(0, 80) },
    },
  });
}

export async function signInWithEmail(email, password) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  return sb.auth.signInWithPassword({ email, password });
}

export async function signInWithOAuth(provider) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  return sb.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: await getRedirectUrl(),
    },
  });
}

export async function sendPasswordReset(email) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  return sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getRedirectUrl()}#/reset-password`,
  });
}

export async function updatePassword(newPassword) {
  const sb = getSupabase();
  if (!sb) throw new Error('auth_not_configured');
  return sb.auth.updateUser({ password: newPassword });
}

export async function signOut() {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function fetchProfile(userId) {
  const sb = getSupabase();
  if (!sb || !userId) return null;
  const { data, error } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId, patch) {
  const sb = getSupabase();
  if (!sb || !userId) throw new Error('not_authenticated');
  const safe = {};
  if (typeof patch.display_name === 'string') safe.display_name = patch.display_name.trim().slice(0, 80);
  if (patch.locale === 'en' || patch.locale === 'fa') safe.locale = patch.locale;
  if (patch.avatar_path === null || typeof patch.avatar_path === 'string') safe.avatar_path = patch.avatar_path;
  const { data, error } = await sb.from('profiles').update(safe).eq('id', userId).select().single();
  if (error) throw error;
  return data;
}
