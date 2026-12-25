import { describe, it, expect } from 'vitest';
import {
  esc,
  safeName,
  safeThumb,
  isHex,
  normPal,
  validPal,
  validateTemplate,
  validateProjectData,
  mergeSpans,
  resolveProjectConflict,
  computeOrphanAssets,
  sanitizeDiagnostics,
  isValidSlug,
} from '../src/core/validators.js';
import { scrubText } from '../src/core/observability.js';

describe('Security escaping & sanitization', () => {
  it('escapes HTML special chars safely', () => {
    expect(esc(`<img src="x" onerror='alert(1)'>&`)).toBe(
      '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;',
    );
  });

  it('preserves Unicode/Persian filenames while stripping unsafe chars', () => {
    expect(safeName('بیت تست: 120/BPM *final*', 'fallback')).toBe('بیت تست 120BPM final');
    expect(safeName('***///', 'fallback')).toBe('fallback');
  });

  it('accepts only base64 raster data image URLs for thumbnails', () => {
    expect(safeThumb('data:image/png;base64,iVBORw0KGgo=')).toBe('data:image/png;base64,iVBORw0KGgo=');
    expect(safeThumb('javascript:alert(1)')).toBe('');
    expect(safeThumb('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
  });

  it('scrubs tokens and emails from telemetry text', () => {
    expect(scrubText('Bearer abc.def.ghi test@example.com sb_secret_12345')).toBe(
      'Bearer [REDACTED] [EMAIL] [REDACTED]',
    );
  });

  it('sanitizes diagnostics payload to allowlisted non-PII keys', () => {
    const out = sanitizeDiagnostics({
      appVersion: '2.0.0',
      webCodecs: true,
      email: 'leak@example.com',
      apiKey: 'secret',
    });
    expect(out).toEqual({ appVersion: '2.0.0', webCodecs: true });
  });
});

describe('Palette, template, and project validation', () => {
  it('validates hex colors and palettes', () => {
    expect(isHex('#a1b2c3')).toBe(true);
    expect(isHex('red')).toBe(false);
    expect(validPal('aero')).toBe(true);
    expect(validPal({ bg: '#000000', a: '#111111', b: '#222222', d: '#333333', ink: '#ffffff' })).toBe(true);
    expect(validPal({ bg: 'url(evil)' })).toBe(false);
    expect(normPal({ bad: true }).bg).toBe('#fdf0fa');
  });

  it('rejects malformed template imports and accepts valid ones', () => {
    expect(() => validateTemplate({ asp: 99, pal: 'pink' })).toThrow();
    expect(() => validateTemplate({ asp: 1, pal: 'invalid-pal' })).toThrow();
    expect(() => validateTemplate({ asp: 1, pal: 'pink', P: [{ type: 'evil' }] })).toThrow();
    const ok = validateTemplate({ name: 'Test', asp: 1.7778, pal: 'mint', O: {}, P: [{ type: 'title' }] });
    expect(ok.asp).toBeCloseTo(1.7778);
    expect(ok.P.length).toBe(1);
  });

  it('filters invalid panels from cloud project data', () => {
    const res = validateProjectData({
      name: 'Cloud Beat',
      asp: 1,
      pal: 'bad',
      P: [{ type: 'title' }, { type: 'xss_bad' }],
      snd: [{ id: 's1' }, null],
      mk: [{ t: 1.5 }, { t: 'NaN' }],
    });
    expect(res.P.length).toBe(1);
    expect(res.snd.length).toBe(1);
    expect(res.mk.length).toBe(1);
    expect(res.pal.bg).toBe('#fdf0fa');
  });

  it('validates share slugs strictly', () => {
    expect(isValidSlug('AbCdEf12_-34')).toBe(true);
    expect(isValidSlug('../etc/passwd')).toBe(false);
    expect(isValidSlug('short')).toBe(false);
  });
});

describe('Timeline ripple span merging & Cloud Sync logic', () => {
  it('merges overlapping deleted intervals cleanly', () => {
    expect(mergeSpans([[5, 10], [2, 8], [12, 14]])).toEqual([[2, 10], [12, 14]]);
    expect(mergeSpans([])).toEqual([]);
  });

  it('resolves local vs remote conflicts deterministically', () => {
    expect(resolveProjectConflict(null, { updated_at: '2026-12-25T00:00:00Z' }).action).toBe('pull');
    expect(resolveProjectConflict({ updated: 1000 }, null).action).toBe('push');
    expect(
      resolveProjectConflict({ updated: Date.parse('2026-12-25T01:00:00Z') }, { updated_at: '2026-12-25T00:00:00Z' }).action,
    ).toBe('push');
    expect(
      resolveProjectConflict({ updated: Date.parse('2026-12-25T00:00:00Z') }, { updated_at: '2026-12-25T01:00:00Z' }).action,
    ).toBe('pull');
  });

  it('computes orphan media assets safely across shared projects', () => {
    const projects = [
      { snd: [{ mid: 'm1' }], P: [{ mid: 'm2' }], cover: 'm3' },
      { snd: [{ mid: 'm1' }], P: [] },
    ];
    const assets = [{ mid: 'm1' }, { mid: 'm2' }, { mid: 'm3' }, { mid: 'm4' }];
    expect(computeOrphanAssets(projects, assets)).toEqual([{ mid: 'm4' }]);
  });
});
