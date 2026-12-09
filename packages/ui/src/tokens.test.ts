import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { contrastPairs, minTouchTarget } from './tokens';

describe('glow theme accessibility', () => {
  it('computes known contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it.each(contrastPairs.map((p) => [p.name, p] as const))('%s meets WCAG AA', (_name, pair) => {
    expect(contrastRatio(pair.fg, pair.bg)).toBeGreaterThanOrEqual(pair.min);
  });

  it('keeps touch targets at least 48dp', () => {
    expect(minTouchTarget).toBeGreaterThanOrEqual(48);
  });
});
