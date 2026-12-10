import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { contrastPairs, layout, maxFontScale, spacing, typography } from './tokens';
import { splitRupee } from './money-text';
import { hairLayers, illustrationFor, illustrationIds, illustrations } from './people';

describe('glow theme accessibility', () => {
  it('computes known contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it.each(contrastPairs.map((p) => [p.name, p] as const))('%s meets WCAG AA', (_name, pair) => {
    expect(contrastRatio(pair.fg, pair.bg)).toBeGreaterThanOrEqual(pair.min);
  });

  it('keeps touch targets at least 48dp', () => {
    expect(layout.minTouchTarget).toBeGreaterThanOrEqual(48);
  });

  it('never uses text smaller than 12px and lets it scale for accessibility', () => {
    for (const [name, t] of Object.entries(typography)) {
      expect(t.fontSize, name).toBeGreaterThanOrEqual(12);
      expect(t.lineHeight, name).toBeGreaterThanOrEqual(t.fontSize);
    }
    expect(maxFontScale).toBeGreaterThanOrEqual(2);
  });

  it('keeps spacing on the 2/4-point grid', () => {
    for (const v of Object.values(spacing)) expect(v % 2).toBe(0);
  });
});

describe('splitRupee', () => {
  it('separates the rupee sign so it can use a font that has it', () => {
    expect(splitRupee('₹1,23,456.78')).toEqual([
      { text: '₹', rupee: true },
      { text: '1,23,456.78', rupee: false },
    ]);
    expect(splitRupee('-₹25.50')).toEqual([
      { text: '-', rupee: false },
      { text: '₹', rupee: true },
      { text: '25.50', rupee: false },
    ]);
    expect(splitRupee('Pay Rohan')).toEqual([{ text: 'Pay Rohan', rupee: false }]);
    expect(splitRupee('')).toEqual([]);
  });
});

describe('illustrated avatars', () => {
  it('every illustration has a face that stands out from its background', () => {
    for (const id of illustrationIds) {
      const p = illustrations[id];
      expect(contrastRatio(p.skin, p.background), id).toBeGreaterThanOrEqual(2);
    }
  });

  it('shows exactly one hair layer per style (beard also gets short hair)', () => {
    const l = hairLayers('curly');
    expect([l.short, l.part, l.long, l.curly, l.bun].filter(Boolean)).toHaveLength(1);
    expect(hairLayers('beard').short).toBe(true);
    expect(hairLayers('beard').beard).toBe(true);
  });

  it('gives the same person the same illustration every time', () => {
    expect(illustrationFor('user-123')).toBe(illustrationFor('user-123'));
    expect(illustrationIds).toContain(illustrationFor(''));
  });
});
