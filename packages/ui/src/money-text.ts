/**
 * Splits text into runs so the ₹ sign can be drawn in a font that has it (Outfit does not).
 * Pure function: no React, so it is unit-tested in Node.
 */
export interface TextRun {
  text: string;
  rupee: boolean;
}

const RUPEE = '₹';

export function splitRupee(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let current = '';
  for (const ch of text) {
    if (ch === RUPEE) {
      if (current) runs.push({ text: current, rupee: false });
      runs.push({ text: ch, rupee: true });
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) runs.push({ text: current, rupee: false });
  return runs;
}
