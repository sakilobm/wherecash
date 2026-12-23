/**
 * @file SupportHeroBadge.tsx
 * @architecture Presentation Layer — Shared UI Component
 * @description Centered squircle icon badge, headline, and subtitle block
 *   shared across Help Center and Share Your Thoughts screens.
 */

import React, { memo, type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';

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
    <Animated.View entering={FadeInDown.duration(360).springify().damping(22)} style={s.wrap}>
      <View
        style={[
          s.badgeOuter,
          {
            backgroundColor: tint + (isDark ? '14' : '10'),
          },
        ]}
      >
        <View
          style={[
            s.badge,
            {
              backgroundColor: tint + (isDark ? '24' : '18'),
              borderColor: tint + (isDark ? '40' : '2E'),
            },
          ]}
        >
          <Ionicons name={icon} size={28} color={tint} />
        </View>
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
  badgeOuter: {
    width: 78,
    height: 78,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['4'],
  },
  badge: {
    width: 62,
    height: 62,
    borderRadius: Radius.xl - 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    lineHeight: 20,
    maxWidth: 290,
  },
});
