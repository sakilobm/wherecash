/**
 * @file SupportHeroBadge.tsx
 * @architecture Presentation Layer — Shared UI Component
 * @description Centered squircle icon badge, headline, and subtitle block
 *   shared across Help Center and Share Your Thoughts screens.
 */

import React, { memo, type ComponentProps } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius } from '@constants/index';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface SupportHeroBadgeProps {
  icon: IoniconName;
  title: string;
  subtitle: string;
  accentColor?: string;
}

export const SupportHeroBadge = memo(function SupportHeroBadge({
  icon,
  title,
  subtitle,
  accentColor,
}: SupportHeroBadgeProps) {
  const { colors, isDark } = useTheme();
  const tint = accentColor ?? (isDark ? colors.brand.secondary : colors.brand.accent);

  return (
    <Animated.View entering={FadeInDown.duration(380).springify().damping(22)} style={s.wrap}>
      <View
        style={[
          s.badge,
          {
            backgroundColor: tint + (isDark ? '20' : '16'),
            borderColor: tint + (isDark ? '38' : '28'),
          },
        ]}
      >
        <Ionicons name={icon} size={30} color={tint} />
      </View>

      <AppText variant="headingMD" color={colors.text.primary} align="center" style={s.title}>
        {title}
      </AppText>

      <AppText variant="bodySM" color={colors.text.secondary} align="center" style={s.subtitle}>
        {subtitle}
      </AppText>
    </Animated.View>
  );
});

const s = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: Spacing['4'],
    paddingTop: Spacing['1'],
    paddingBottom: Spacing['2'],
  },
  badge: {
    width: 66,
    height: 66,
    borderRadius: Radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['4'],
  },
  title: {
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: Spacing['2'],
  },
  subtitle: {
    lineHeight: 21,
    maxWidth: 300,
  },
});
