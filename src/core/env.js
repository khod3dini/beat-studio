// Public client configuration (NEVER place private secrets in VITE_* variables).
export const ENV = {
  supabaseUrl: (import.meta.env?.VITE_SUPABASE_URL || '').trim(),
  supabasePublishableKey: (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim(),
  basePath: import.meta.env?.VITE_BASE_PATH || '/',
  apiBase: (import.meta.env?.VITE_API_BASE || '/api').replace(/\/+$/, ''),
  storageProvider: (import.meta.env?.VITE_STORAGE_PROVIDER || 'supabase').toLowerCase(),
  enableBilling: String(import.meta.env?.VITE_ENABLE_BILLING || 'false') === 'true',
  sentryDsn: (import.meta.env?.VITE_SENTRY_DSN || '').trim(),
  analyticsDomain: (import.meta.env?.VITE_ANALYTICS_DOMAIN || '').trim(),
  analyticsSrc: (import.meta.env?.VITE_ANALYTICS_SRC || '').trim(),
  appVersion: '2.0.0',
};

export const PLAN_LIMITS = {
  free: {
    label: 'Free',
    storageBytes: 250 * 1024 * 1024, // 250 MB
    maxProjects: 50,
    maxExportRes: 1920,
    watermark: false,
  },
  pro: {
    label: 'Pro',
    storageBytes: 5 * 1024 * 1024 * 1024, // 5 GB
    maxProjects: 500,
    maxExportRes: 3840,
    watermark: false,
  },
  studio: {
    label: 'Studio',
    storageBytes: 25 * 1024 * 1024 * 1024, // 25 GB
    maxProjects: 2000,
    maxExportRes: 3840,
    watermark: false,
  },
};

export function hasSupabaseConfig() {
  return Boolean(ENV.supabaseUrl && ENV.supabasePublishableKey);
}
