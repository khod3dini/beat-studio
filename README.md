# Beat Studio v2

Full-stack, offline-first audio-reactive visual maker with a Premiere-style multi-track timeline, MIDI extraction, Auto Edit footage proxy, user accounts, cloud sync, public sharing, template gallery, PWA support, and fast-start H.264/AAC MP4 export.

## Architecture

- **Frontend (Vite + modular ES modules):**
  - `src/editor/studioEngine.js` — Verified Canvas 2D renderer, timeline/ripple engine, WebAudio engine, MIDI parser/exporter/extractor, WebCodecs + MediaRecorder MP4 export, IndexedDB engine.
  - `src/core/` — Public env config, pure validators/escaping (`esc`, `safeName`, `safeThumb`, `normPal`, `validateTemplate`, `mergeSpans`, `resolveProjectConflict`, `computeOrphanAssets`), EN/FA i18n with RTL support, optional observability hook.
  - `src/auth/` — Supabase Auth singleton (PKCE flow, Email/Password, Google & GitHub OAuth) + non-destructive Guest → Account migration.
  - `src/storage/` — IndexedDB v1 adapter (`beatstudio`) + offline-first SHA-256 deduplicated cloud sync engine (`delete_project_and_orphans`).
  - `src/pages/` — Landing, Account & Storage modal, Public Share view (`/share/<slug>`), Community Template Gallery, Privacy & Terms pages.
  - `src/ui/` — Auth, Feedback, and Share modals.
  - `public/` — SVG/PNG icons, `manifest.webmanifest`, `sw.js` (app-shell only), `og-image.png`, `robots.txt`, `sitemap.xml`.
- **Backend (Supabase, `eu-west-1`):**
  - `supabase/migrations/20261225000000_init_beat_studio.sql` — 7 RLS-protected tables (`profiles`, `projects`, `templates`, `media_assets`, `project_media`, `feedback`, `subscriptions`), column-level grants, quota/usage triggers, CSPRNG share slugs, orphan-safe delete RPC, and private Storage buckets (`user-media`, `thumbs`).
  - `supabase/functions/` — `delete-account`, `shared-asset-url`, `feedback-submit`, `billing-webhook` (HMAC stub), `media-search-proxy`.
- **Edge Hosting & Proxy (Cloudflare Workers):**
  - `worker/index.js` + `wrangler.jsonc` — Serves Vite `dist/` static assets with SPA fallback and security headers, plus `/api/health`, `/api/media-search` (Pexels/Pixabay/NASA proxy with rate limiting & edge cache), and `/api/r2/*` (ready behind R2 binding).

## Local Development

```bash
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (public keys only)
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
npm run check:secrets
```

## Deployment & Manual Dashboard Checklist

1. **Cloudflare Workers full SPA deploy:** Set `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` in GitHub repository secrets (or connect **Cloudflare Workers Builds** to this repo) to deploy `dist/` + `worker/index.js` on merges to `main`.
2. **Stock footage API keys (optional):** Add `PEXELS_API_KEY` and `PIXABAY_API_KEY` as Cloudflare Worker secrets (`wrangler secret put PEXELS_API_KEY`) to enable server-proxied Pexels/Pixabay search (NASA works with zero key).
3. **OAuth providers (optional):** In Supabase Dashboard → Auth → Providers, configure Google and/or GitHub Client ID/Secret and add redirect URLs: `https://beat-studio.a-dinpoor7.workers.dev/`, `http://localhost:5173/`, and any custom domain.
4. **Production email sender (optional):** Configure custom SMTP in Supabase Auth settings for branded confirmation/reset emails.
5. **Cloudflare R2 offload (optional):** Enable R2 in Cloudflare Dashboard, create a bucket, bind `MEDIA_BUCKET` in `wrangler.jsonc`, and set `VITE_STORAGE_PROVIDER=r2`.
6. **Observability & Billing (optional):** Set `VITE_SENTRY_DSN`, `VITE_ANALYTICS_DOMAIN`, `VITE_ANALYTICS_SRC`, and (when ready for paid tiers) `VITE_ENABLE_BILLING=true` + `BILLING_WEBHOOK_SECRET` in Supabase Edge Function secrets.
