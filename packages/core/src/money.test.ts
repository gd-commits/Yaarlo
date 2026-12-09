import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { MAX_PAISE, addPaise, formatRupees, isPaise, paise, parseRupees } from './money';

describe('parseRupees', () => {
  it.each([
    ['250', 25000],
    ['99.5', 9950],
    ['99.05', 9905],
    ['1,250.75', 125075],
    ['₹ 10', 1000],
    ['0', 0],
  ])('parses %s', (input, expected) => {
    expect(parseRupees(input)).toBe(expected);
  });

  it.each(['', 'abc', '-5', '1.234', '1e3', '12.', '.5', 'NaN', '999999999'])(
    'rejects %s',
    (input) => {
      expect(parseRupees(input)).toBeNull();
    },
  );

  it('round-trips through formatting for every valid amount', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: MAX_PAISE }), (n) => {
        const text = formatRupees(paise(n));
        expect(parseRupees(text)).toBe(n);
      }),
    );
  });
});

describe('formatRupees', () => {
  it.each([
    [0, '₹0.00'],
    [5, '₹0.05'],
    [100000, '₹1,000.00'],
    [12345678, '₹1,23,456.78'],
    [1_000_000_000, '₹1,00,00,000.00'],
    [-2550, '-₹25.50'],
  ])('formats %d as %s', (n, expected) => {
    expect(formatRupees(paise(n))).toBe(expected);
  });
});

describe('paise guards', () => {
  it('rejects fractions, NaN and out-of-range values', () => {
    for (const bad of [0.5, Number.NaN, Infinity, MAX_PAISE + 1]) {
      expect(isPaise(bad)).toBe(false);
      expect(() => paise(bad)).toThrow(RangeError);
    }
  });

  it('addition stays exact', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1e8 }), fc.integer({ min: 0, max: 1e8 }), (a, b) => {
        expect(addPaise(paise(a), paise(b))).toBe(a + b);
      }),
    );
  });
});
