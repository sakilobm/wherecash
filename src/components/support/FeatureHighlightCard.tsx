/**
 * @file FeatureHighlightCard.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Feature showcase card for the About 2×2 grid, featuring bespoke
 *   multi-tone SVG line-art illustrations tuned for both Dark and Light themes.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Rect, Path, Circle, Line } from 'react-native-svg';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius } from '@constants/index';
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
}: {
  id: FeatureHighlightId;
  accent: string;
  secondary: string;
  stroke: string;
}) {
  if (id === 'tracking') {
    return (
      <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
        <Rect x={10} y={12} width={30} height={36} rx={6} fill={accent + '22'} stroke={stroke} strokeWidth={2} />
        <Rect x={18} y={8} width={14} height={7} rx={3.5} fill={accent} stroke={stroke} strokeWidth={1.8} />
        <Rect x={15} y={21} width={6} height={6} rx={1.5} fill={secondary} />
        <Line x1={25} y1={24} x2={34} y2={24} stroke={stroke} strokeWidth={2} strokeLinecap="round" />
        <Rect x={15} y={31} width={6} height={6} rx={1.5} fill={accent} />
        <Line x1={25} y1={34} x2={33} y2={34} stroke={stroke} strokeWidth={2} strokeLinecap="round" />
        <Path d="M35 37L46 26L50 30L39 41L33 43L35 37Z" fill={secondary} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />
      </Svg>
    );
  }

  if (id === 'budgets') {
    return (
      <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
        <Rect x={10} y={31} width={8} height={15} rx={3} fill={accent + '40'} stroke={stroke} strokeWidth={1.8} />
        <Rect x={22} y={23} width={8} height={23} rx={3} fill={accent + '90'} stroke={stroke} strokeWidth={1.8} />
        <Rect x={34} y={16} width={8} height={30} rx={3} fill={secondary} stroke={stroke} strokeWidth={1.8} />
        <Path d="M10 22L23 14L33 17L45 8" stroke={accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M39 8H45V14" stroke={accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={42} cy={41} r={8} fill="#FFFFFF" stroke={stroke} strokeWidth={1.8} />
        <Path d="M39 41L41.2 43.2L45.5 38.8" stroke={accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  if (id === 'ledger') {
    return (
      <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
        <Rect x={9} y={14} width={28} height={30} rx={6} fill={accent + '25'} stroke={stroke} strokeWidth={2} />
        <Circle cx={23} cy={25} r={5} fill={secondary} stroke={stroke} strokeWidth={1.8} />
        <Path d="M15 37C15 33.5 18.6 31.5 23 31.5C27.4 31.5 31 33.5 31 37" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
        <Circle cx={40} cy={35} r={10} fill={accent} stroke={stroke} strokeWidth={1.8} />
        <Path d="M36 33H44M41.5 30.5L44 33L41.5 35.5M44 37.5H36M38.5 35L36 37.5L38.5 40" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  return (
    <Svg width={56} height={56} viewBox="0 0 56 56" fill="none">
      <Path
        d="M28 8L44 14.5V27.5C44 37.2 37.2 44.8 28 48C18.8 44.8 12 37.2 12 27.5V14.5L28 8Z"
        fill={accent + '28'}
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Rect x={21} y={26} width={14} height={11} rx={3} fill={secondary} stroke={stroke} strokeWidth={1.8} />
      <Path d="M24 26V22.5C24 20.3 25.8 18.5 28 18.5C30.2 18.5 32 20.3 32 22.5V26" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={28} cy={31.5} r={1.8} fill="#FFFFFF" />
    </Svg>
  );
}

export const FeatureHighlightCard = memo(function FeatureHighlightCard({
  item,
  index,
}: FeatureHighlightCardProps) {
  const { colors, isDark } = useTheme();
  const strokeColor = isDark ? '#E2E8F0' : '#1E293B';

  return (
    <Animated.View
      entering={FadeInDown.delay(100 + index * 60).duration(380).springify().damping(22)}
      style={[
        s.card,
        {
          backgroundColor: colors.surface.sheet,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
          shadowColor: colors.black,
        },
      ]}
    >
      <View
        style={[
          s.artWrap,
          {
            backgroundColor: item.accentColor + (isDark ? '14' : '0E'),
          },
        ]}
      >
        <FeatureIllustration
          id={item.id}
          accent={item.accentColor}
          secondary={item.secondaryColor}
          stroke={strokeColor}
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
    padding: Spacing['4'],
    minHeight: 162,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  artWrap: {
    width: 68,
    height: 68,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: Spacing['3'],
  },
  title: {
    fontWeight: '700',
    fontSize: 14.5,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  desc: {
    fontSize: 12,
    lineHeight: 17,
  },
});
