// Optional observability (Sentry-compatible envelope hook + privacy-friendly analytics).
// Gracefully disabled when VITE_SENTRY_DSN / VITE_ANALYTICS_DOMAIN are empty.
import { ENV } from './env.js';

export function scrubText(input) {
  return String(input || '')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/token=[A-Za-z0-9._-]+/gi, 'token=[REDACTED]')
    .replace(/apikey=[A-Za-z0-9._-]+/gi, 'apikey=[REDACTED]')
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]');
}

let sentryEndpoint = null;
let sentryKey = null;

function parseDsn(dsn) {
  try {
    const u = new URL(dsn);
    const projectId = u.pathname.replace(/^\/+/, '');
    if (!u.username || !projectId) return null;
    return {
      key: u.username,
      endpoint: `${u.protocol}//${u.host}/api/${projectId}/store/`,
    };
  } catch (_) {
    return null;
  }
}

export function initObservability() {
  if (ENV.sentryDsn) {
    const p = parseDsn(ENV.sentryDsn);
    if (p) {
      sentryEndpoint = p.endpoint;
      sentryKey = p.key;
    }
  }
  if (ENV.analyticsDomain && ENV.analyticsSrc && typeof document !== 'undefined') {
    const s = document.createElement('script');
    s.defer = true;
    s.dataset.domain = ENV.analyticsDomain;
    s.src = ENV.analyticsSrc;
    document.head.appendChild(s);
  }
}

export function reportError(err, context = {}) {
  const message = scrubText(err && err.message ? err.message : err);
  if (!sentryEndpoint || !sentryKey) return;
  try {
    const payload = {
      level: 'error',
      platform: 'javascript',
      release: ENV.appVersion,
      message,
      extra: Object.fromEntries(
        Object.entries(context || {}).map(([k, v]) => [k, scrubText(typeof v === 'object' ? JSON.stringify(v) : v).slice(0, 300)]),
      ),
    };
    fetch(`${sentryEndpoint}?sentry_key=${encodeURIComponent(sentryKey)}&sentry_version=7`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch (_) {}
}

export function trackEvent(name, props = {}) {
  if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
    try { window.plausible(name, { props }); } catch (_) {}
  }
}
