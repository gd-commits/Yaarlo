/**
 * Illustrated avatars used before a member adds a photo (and in demos and Trip Wrap).
 * Pure data, so it is unit-tested; `Avatar.tsx` draws it with react-native-svg.
 */

export type HairStyle = 'short' | 'part' | 'long' | 'curly' | 'bun' | 'beard';

export interface Illustration {
  skin: string;
  skinShade: string;
  hair: string;
  shirt: string;
  background: string;
  hairStyle: HairStyle;
}

export const illustrations = {
  a: {
    skin: '#B07A52',
    skinShade: '#93603D',
    hair: '#1B1410',
    shirt: '#C6F05A',
    background: '#232A19',
    hairStyle: 'short',
  },
  b: {
    skin: '#9C6644',
    skinShade: '#7F5034',
    hair: '#120D0A',
    shirt: '#E07A5F',
    background: '#2C201D',
    hairStyle: 'long',
  },
  c: {
    skin: '#C08A62',
    skinShade: '#A1704B',
    hair: '#231812',
    shirt: '#6C8EC4',
    background: '#1B2433',
    hairStyle: 'beard',
  },
  d: {
    skin: '#8A5A3C',
    skinShade: '#70462D',
    hair: '#0F0B08',
    shirt: '#E8C547',
    background: '#2B2717',
    hairStyle: 'curly',
  },
  e: {
    skin: '#A8704A',
    skinShade: '#8B5A38',
    hair: '#1E1712',
    shirt: '#7FB7A4',
    background: '#172925',
    hairStyle: 'part',
  },
  f: {
    skin: '#C9946B',
    skinShade: '#AB7A53',
    hair: '#2A1C14',
    shirt: '#B58BD6',
    background: '#251C2D',
    hairStyle: 'bun',
  },
} as const satisfies Record<string, Illustration>;

export type IllustrationId = keyof typeof illustrations;
export const illustrationIds = Object.keys(illustrations) as IllustrationId[];

/** Which drawing layers are visible for a hair style. */
export function hairLayers(style: HairStyle) {
  return {
    short: style === 'short' || style === 'beard',
    part: style === 'part',
    long: style === 'long',
    curly: style === 'curly',
    bun: style === 'bun',
    beard: style === 'beard',
    glasses: style === 'curly',
    /** A beard covers the mouth, so the smile is drawn in a light colour on top. */
    mouthColor: style === 'beard' ? '#F0E2CF' : '#4A2A1A',
  };
}

/**
 * Picks an illustration for a member from an opaque, stable id (e.g. their user id),
 * so the same person always looks the same. Uses a simple string hash: no personal data needed.
 */
export function illustrationFor(stableId: string): IllustrationId {
  let h = 0;
  for (let i = 0; i < stableId.length; i++) h = (h * 31 + stableId.charCodeAt(i)) >>> 0;
  return illustrationIds[h % illustrationIds.length] ?? 'a';
}
