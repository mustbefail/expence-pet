import { describe, expect, it } from 'vitest';

function toLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const LIGHT = {
  bg: '#fafaf7',
  surface: '#ffffff',
  surfaceSunken: '#f4f3ee',
  surfaceElevated: '#ffffff',
};

const DARK = {
  bg: '#0e0e11',
  surface: '#17171c',
  surfaceSunken: '#131318',
  surfaceElevated: '#1f1f26',
};

const AA = 4.5;

describe('WCAG AA contrast — text token pairs', () => {
  it('light --color-text-muted (#6e6e7a) on worst-case bg (#fafaf7)', () => {
    expect(contrast('#6e6e7a', LIGHT.bg)).toBeGreaterThanOrEqual(AA);
  });

  it('light --color-text-muted (#6e6e7a) on surface (#ffffff)', () => {
    expect(contrast('#6e6e7a', LIGHT.surface)).toBeGreaterThanOrEqual(AA);
  });

  it('dark --color-text-muted (#9a9aab) on bg (#0e0e11)', () => {
    expect(contrast('#9a9aab', DARK.bg)).toBeGreaterThanOrEqual(AA);
  });

  it('dark --color-text-muted (#9a9aab) on surface (#17171c)', () => {
    expect(contrast('#9a9aab', DARK.surface)).toBeGreaterThanOrEqual(AA);
  });

  it('dark --color-text-muted (#9a9aab) on surface-sunken (#131318)', () => {
    expect(contrast('#9a9aab', DARK.surfaceSunken)).toBeGreaterThanOrEqual(AA);
  });
});

describe('WCAG AA contrast — badge fg on soft backgrounds (light)', () => {
  it('success badge fg (#0f6b32) on success-soft (#e1f7ea)', () => {
    expect(contrast('#0f6b32', '#e1f7ea')).toBeGreaterThanOrEqual(AA);
  });

  it('warning badge fg (#7a4d00) on warning-soft (#fef3d7)', () => {
    expect(contrast('#7a4d00', '#fef3d7')).toBeGreaterThanOrEqual(AA);
  });

  it('danger badge fg (#a31515) on danger-soft (#fde5e5)', () => {
    expect(contrast('#a31515', '#fde5e5')).toBeGreaterThanOrEqual(AA);
  });

  it('streak badge fg (#9a3412) on streak-soft (#ffe4d9)', () => {
    expect(contrast('#9a3412', '#ffe4d9')).toBeGreaterThanOrEqual(AA);
  });
});

describe('WCAG AA contrast — badge fg on soft backgrounds (dark)', () => {
  it('success badge fg (#4ade80) on success-soft (#16331f)', () => {
    expect(contrast('#4ade80', '#16331f')).toBeGreaterThanOrEqual(AA);
  });

  it('warning badge fg (#fbbf24) on warning-soft (#3a2b0e)', () => {
    expect(contrast('#fbbf24', '#3a2b0e')).toBeGreaterThanOrEqual(AA);
  });

  it('danger badge fg (#f87171) on danger-soft (#3a1818)', () => {
    expect(contrast('#f87171', '#3a1818')).toBeGreaterThanOrEqual(AA);
  });

  it('streak badge fg (#ff8050) on streak-soft (#3a1f12)', () => {
    expect(contrast('#ff8050', '#3a1f12')).toBeGreaterThanOrEqual(AA);
  });
});

describe('WCAG AA contrast — button surfaces', () => {
  it('danger btn white text on #c81e1e', () => {
    expect(contrast('#ffffff', '#c81e1e')).toBeGreaterThanOrEqual(AA);
  });

  it('dark accent white text on #6b5bff (dark mode primary)', () => {
    expect(contrast('#ffffff', '#6b5bff')).toBeGreaterThanOrEqual(AA);
  });
});
