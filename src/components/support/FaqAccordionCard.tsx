/**
 * @file FaqAccordionCard.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Expandable FAQ accordion card with Reanimated UI-thread chevron
 *   rotation, subtle icon badge, and tactile press feedback.
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius } from '@constants/index';
import type { FaqItem } from '@features/support/data/faqData';

interface FaqAccordionCardProps {
  item: FaqItem;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

export const FaqAccordionCard = memo(function FaqAccordionCard({
  item,
  isExpanded,
  onToggle,
}: FaqAccordionCardProps) {
  const { colors, isDark } = useTheme();
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(isExpanded ? 180 : 0, { duration: 220 });
  }, [isExpanded]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const iconTint = isDark ? colors.brand.secondary : colors.brand.accent;

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      style={({ pressed }) => [
        s.card,
        {
          backgroundColor: colors.surface.sheet,
          borderColor: isExpanded
            ? iconTint + (isDark ? '45' : '38')
            : isDark
              ? 'rgba(255,255,255,0.07)'
              : 'rgba(15,23,42,0.06)',
          shadowColor: colors.black,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={s.row}>
        <View
          style={[
            s.iconBox,
            {
              backgroundColor: iconTint + (isDark ? '1C' : '12'),
            },
          ]}
        >
          <Ionicons name={item.icon} size={18} color={iconTint} />
        </View>

        <AppText variant="labelMD" color={colors.text.primary} style={s.question}>
          {item.question}
        </AppText>

        <Animated.View style={[s.chevron, chevronStyle]}>
          <Ionicons name="chevron-down" size={17} color={colors.text.tertiary} />
        </Animated.View>
      </View>

      {isExpanded && (
        <Animated.View entering={FadeIn.duration(200)} style={s.answerWrap}>
          <AppText variant="bodySM" color={colors.text.secondary} style={s.answer}>
            {item.answer}
          </AppText>
        </Animated.View>
      )}
    </Pressable>
  );
});

const s = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'] + 2,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
      android: { elevation: 1 },
    }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'],
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  question: {
    flex: 1,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
  },
  chevron: {
    padding: 2,
  },
  answerWrap: {
    marginTop: Spacing['3'],
    paddingLeft: 50,
    paddingRight: Spacing['2'],
  },
  answer: {
    fontSize: 13.5,
    lineHeight: 20,
  },
});
