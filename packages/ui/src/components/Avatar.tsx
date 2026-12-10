import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { hairLayers, illustrations, type IllustrationId } from '../people';

export interface AvatarProps {
  illustration: IllustrationId;
  size?: number;
  /** The member's display name, read by screen readers. */
  label: string;
}

/**
 * Illustrated avatar, shown until a member adds a photo. A member's real photo is a separate,
 * encrypted image shown only on screenshot-protected screens (see docs/PLAN.md, Phase 2).
 */
export function Avatar({ illustration, size = 40, label }: AvatarProps) {
  const p = illustrations[illustration];
  const l = hairLayers(p.hairStyle);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: p.background,
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {l.long && (
          <Path
            d="M18.5 26 C 16.5 9, 47.5 9, 45.5 26 L 47 47 C 40 52, 24 52, 17 47 Z"
            fill={p.hair}
          />
        )}
        <Path d="M9 64 C 10 49, 54 49, 55 64 Z" fill={p.shirt} />
        <Rect x={28} y={35} width={8} height={9} rx={3} fill={p.skinShade} />
        <Ellipse cx={32} cy={27} rx={11} ry={13} fill={p.skin} />
        <Ellipse cx={20.8} cy={28.5} rx={1.8} ry={2.6} fill={p.skinShade} />
        <Ellipse cx={43.2} cy={28.5} rx={1.8} ry={2.6} fill={p.skinShade} />
        {l.short && (
          <Path
            d="M20.5 26 C 19.6 12.5, 44.4 12.5, 43.5 26 C 41.5 19.5, 35.5 17.2, 32 17.2 C 27.5 17.2, 23 20, 20.5 26 Z"
            fill={p.hair}
          />
        )}
        {l.part && (
          <Path
            d="M20.5 25.5 C 18.8 11.5, 45.4 10.8, 43.5 25.5 C 42.6 18.5, 31 14.6, 25 19.6 C 22.6 21.6, 21.3 23.4, 20.5 25.5 Z"
            fill={p.hair}
          />
        )}
        {l.long && (
          <Path
            d="M21 25.5 C 21.8 14.5, 42.2 14, 43 25.5 C 39.5 18.6, 26.5 18, 21 25.5 Z"
            fill={p.hair}
          />
        )}
        {l.curly && (
          <G fill={p.hair}>
            <Circle cx={22} cy={21} r={5} />
            <Circle cx={26.5} cy={15.8} r={5.6} />
            <Circle cx={32.5} cy={13.8} r={6} />
            <Circle cx={38.5} cy={16} r={5.6} />
            <Circle cx={42.6} cy={21.2} r={4.8} />
          </G>
        )}
        {l.bun && (
          <G fill={p.hair}>
            <Circle cx={32} cy={11} r={6} />
            <Path d="M20.5 26 C 19.6 12.5, 44.4 12.5, 43.5 26 C 40.5 18.6, 23.5 18.6, 20.5 26 Z" />
          </G>
        )}
        {l.beard && (
          <Path
            d="M21.4 29 C 21.8 40, 42.2 40, 42.6 29 C 41.2 35.6, 36.4 38.6, 32 38.6 C 27.6 38.6, 22.8 35.6, 21.4 29 Z M27.5 33.2 C 30 31.8, 34 31.8, 36.5 33.2 C 34 33.9, 30 33.9, 27.5 33.2 Z"
            fill={p.hair}
          />
        )}
        <Circle cx={27.6} cy={28} r={1.4} fill="#1A120C" />
        <Circle cx={36.4} cy={28} r={1.4} fill="#1A120C" />
        <Path
          d="M28.6 34 Q 32 36.8, 35.4 34"
          stroke={l.mouthColor}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
        />
        {l.glasses && (
          <G fill="none" stroke="#EDE6D3" strokeWidth={1.2}>
            <Circle cx={27.6} cy={28} r={3.8} />
            <Circle cx={36.4} cy={28} r={3.8} />
            <Path d="M31.4 28 H 32.6" />
          </G>
        )}
      </Svg>
    </View>
  );
}

export interface AvatarStackProps {
  members: { illustration: IllustrationId; label: string }[];
  size?: number;
  /** Colour of the ring separating overlapping faces: the surface they sit on. */
  ringColor: string;
  max?: number;
}

export function AvatarStack({ members, size = 28, ringColor, max = 5 }: AvatarStackProps) {
  const shown = members.slice(0, max);
  return (
    <View
      accessible
      accessibilityLabel={`${members.length} members`}
      style={{ flexDirection: 'row' }}
    >
      {shown.map((m, i) => (
        <View
          key={`${m.label}-${i}`}
          importantForAccessibility="no-hide-descendants"
          style={{
            marginLeft: i === 0 ? 0 : -Math.round(size / 3),
            borderWidth: 2,
            borderColor: ringColor,
            borderRadius: size,
          }}
        >
          <Avatar illustration={m.illustration} size={size} label={m.label} />
        </View>
      ))}
    </View>
  );
}
