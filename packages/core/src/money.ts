/**
 * Money is always an integer number of paise. Never use floating point for money:
 * 0.1 + 0.2 !== 0.3 and those errors would show up as wrong balances between friends.
 */

declare const PaiseBrand: unique symbol;
export type Paise = number & { readonly [PaiseBrand]: true };

/** Largest amount Yaarlo accepts for one expense: ₹1,00,00,000 (one crore). */
export const MAX_PAISE = 1_000_000_000 as Paise;

export function isPaise(value: unknown): value is Paise {
  return typeof value === 'number' && Number.isSafeInteger(value) && Math.abs(value) <= MAX_PAISE;
}

export function paise(value: number): Paise {
  if (!isPaise(value)) {
    throw new RangeError('Amount must be a whole number of paise within the allowed range.');
  }
  return value;
}

const RUPEE_INPUT = /^(\d{1,8})(?:\.(\d{1,2}))?$/;

/**
 * Parse what a person typed ("250", "99.5", "1,250.75") into paise without floating point.
 * Returns null for anything that is not a plain, non-negative rupee amount.
 */
export function parseRupees(input: string): Paise | null {
  const cleaned = input.trim().replace(/,/g, '').replace(/^₹\s*/, '');
  const match = RUPEE_INPUT.exec(cleaned);
  if (!match) return null;
  const rupees = Number(match[1]);
  const fraction = (match[2] ?? '').padEnd(2, '0');
  const total = rupees * 100 + Number(fraction);
  return isPaise(total) ? total : null;
}

/** Format paise using the Indian numbering system, e.g. 12345678 → "₹1,23,456.78". */
export function formatRupees(amount: Paise): string {
  const negative = amount < 0;
  const abs = Math.abs(amount);
  const rupees = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, '0');
  const digits = String(rupees);
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}` : lastThree;
  return `${negative ? '-' : ''}₹${grouped}.${fraction}`;
}

export function addPaise(a: Paise, b: Paise): Paise {
  return paise(a + b);
}
