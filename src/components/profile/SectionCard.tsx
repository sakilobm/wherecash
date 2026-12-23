/**
 * @file SectionCard.tsx
 * @architecture Presentation Layer — Atomic UI Container
 * @description Calm, elevated grouped card container for Profile settings sections.
 *   Minimalist editorial header with zero loud accent stripes or visual noise.
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';

interface Props {
  title?: string;
  children: React.ReactNode;
  delay?: number;
  /** Kept optional for backwards compatibility with any callers. */
  accentColor?: string;
}

function useEntrance(delay: number) {
  const opacity = useSharedValue(0);
  const ty = useSharedValue(14);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 300 }));
    ty.value = withDelay(delay, withSpring(0, { damping: 24, stiffness: 220 }));
  }, [delay]);
  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: ty.value }],
  }));
}

export const SectionCard = React.memo(function SectionCard({
  title,
  children,
  delay = 0,
}: Props) {
  const { colors, isDark } = useTheme();
  const anim = useEntrance(delay);

  return (
    <Animated.View style={anim}>
      {title && (
        <AppText
          variant="labelSM"
          style={[s.sectionLabel, { color: colors.text.tertiary }]}
        >
          {title.toUpperCase()}
        </AppText>
      )}
      <View
        style={[
          s.card,
          {
            backgroundColor: isDark ? colors.background.tertiary : colors.surface.sheet,
            borderColor: isDark
              ? 'rgba(255,255,255,0.07)'
              : 'rgba(15,23,42,0.06)',
            shadowColor: colors.black,
          },
        ]}
      >
        {children}
      </View>
    </Animated.View>
  );
});

const s = StyleSheet.create({
  sectionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    letterSpacing: 0.7,
    marginBottom: Spacing['2'],
    marginLeft: Spacing['1'],
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 1 },
    }),
  },
});
