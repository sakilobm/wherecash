/**
 * @file FeatureHighlightCard.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Feature showcase card for the About 2×2 grid, featuring clean
 *   open-canvas multi-tone SVG line-art illustrations tuned for Dark & Light modes.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Rect, Path, Circle, Line } from 'react-native-svg';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';
import type {
  FeatureHighlightItem,
  FeatureHighlightId,
} from '@features/support/data/aboutData';

interface FeatureHighlightCardProps {
  item: FeatureHighlightItem;
  index: number;
}

function FeatureIllustration({
  id,
  accent,
  secondary,
  stroke,
  badgeBg,
}: {
  id: FeatureHighlightId;
  accent: string;
  secondary: string;
  stroke: string;
  badgeBg: string;
}) {
  if (id === 'tracking') {
    return (
      <Svg width={64} height={64} viewBox="0 0 64 64" fill="none">
        <Rect x={12} y={14} width={32} height={38} rx={7} fill={accent + '22'} stroke={stroke} strokeWidth={2.2} />
        <Rect x={20} y={9} width={16} height={8} rx={4} fill={accent} stroke={stroke} strokeWidth={2} />
        <Rect x={18} y={24} width={7} height={7} rx={2} fill={secondary} />
        <Line x1={29} y1={27.5} x2={38} y2={27.5} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
        <Rect x={18} y={35} width={7} height={7} rx={2} fill={accent} />
        <Line x1={29} y1={38.5} x2={37} y2={38.5} stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
        <Path d="M39 42L51 30L56 35L44 47L37 49L39 42Z" fill={secondary} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
      </Svg>
    );
  }

  if (id === 'budgets') {
    return (
      <Svg width={64} height={64} viewBox="0 0 64 64" fill="none">
        <Rect x={11} y={35} width={10} height={17} rx={3.5} fill={accent + '3D'} stroke={stroke} strokeWidth={2} />
        <Rect x={25} y={26} width={10} height={26} rx={3.5} fill={accent + '88'} stroke={stroke} strokeWidth={2} />
        <Rect x={39} y={18} width={10} height={34} rx={3.5} fill={secondary} stroke={stroke} strokeWidth={2} />
        <Path d="M11 25L26 16L37 19L51 9" stroke={accent} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M44 9H51V16" stroke={accent} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={47} cy={46} r={9.5} fill={badgeBg} stroke={stroke} strokeWidth={2} />
        <Path d="M43.5 46L46 48.5L51 43.5" stroke={accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  if (id === 'ledger') {
    return (
      <Svg width={64} height={64} viewBox="0 0 64 64" fill="none">
        <Rect x={10} y={16} width={32} height={34} rx={7} fill={accent + '22'} stroke={stroke} strokeWidth={2.2} />
        <Circle cx={26} cy={28} r={6} fill={secondary} stroke={stroke} strokeWidth={2} />
        <Path d="M16.5 42.5C16.5 38 20.7 35.5 26 35.5C31.3 35.5 35.5 38 35.5 42.5" stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
        <Circle cx={46} cy={40} r={11.5} fill={accent} stroke={stroke} strokeWidth={2} />
        <Path d="M41.5 37.5H50.5M47.8 34.8L50.5 37.5L47.8 40.2M50.5 42.5H41.5M44.2 39.8L41.5 42.5L44.2 45.2" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  return (
    <Svg width={64} height={64} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 9L50 16.5V31.5C50 42.6 42.4 51.3 32 55C21.6 51.3 14 42.6 14 31.5V16.5L32 9Z"
        fill={accent + '24'}
        stroke={stroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Rect x={24} y={30} width={16} height={13} rx={3.5} fill={secondary} stroke={stroke} strokeWidth={2} />
      <Path d="M27.5 30V25.5C27.5 23 29.5 21 32 21C34.5 21 36.5 23 36.5 25.5V30" stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx={32} cy={36.5} r={2} fill="#FFFFFF" />
    </Svg>
  );
}

export const FeatureHighlightCard = memo(function FeatureHighlightCard({
  item,
  index,
}: FeatureHighlightCardProps) {
  const { colors, isDark } = useTheme();
  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;
  const strokeColor = isDark ? '#E2E8F0' : '#1E293B';

  return (
    <Animated.View
      entering={FadeInDown.delay(90 + index * 55).duration(360).springify().damping(22)}
      style={[
        s.card,
        {
          backgroundColor: cardBg,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
          shadowColor: colors.black,
        },
      ]}
    >
      <View style={s.artWrap}>
        <FeatureIllustration
          id={item.id}
          accent={item.accentColor}
          secondary={item.secondaryColor}
          stroke={strokeColor}
          badgeBg={cardBg}
        />
      </View>

      <AppText variant="labelLG" color={colors.text.primary} style={s.title}>
        {item.title}
      </AppText>
      <AppText variant="caption" color={colors.text.secondary} style={s.desc}>
        {item.description}
      </AppText>
    </Animated.View>
  );
});

const s = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing['4'],
    paddingTop: Spacing['5'],
    paddingBottom: Spacing['4'],
    minHeight: 168,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  artWrap: {
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3'],
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  desc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
