/**
 * @file FaqAccordionCard.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Expandable FAQ accordion card with crisp Poppins typography,
 *   Reanimated UI-thread chevron rotation, and subtle card elevation.
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';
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
  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      style={({ pressed }) => [
        s.card,
        {
          backgroundColor: cardBg,
          borderColor: isExpanded
            ? iconTint + (isDark ? '55' : '40')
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
              backgroundColor: isExpanded
                ? iconTint + (isDark ? '2C' : '1C')
                : iconTint + (isDark ? '18' : '10'),
            },
          ]}
        >
          <Ionicons name={item.icon} size={18} color={iconTint} />
        </View>

        <AppText variant="labelMD" color={colors.text.primary} style={s.question}>
          {item.question}
        </AppText>

        <Animated.View style={[s.chevron, chevronStyle]}>
          <Ionicons
            name="chevron-down"
            size={18}
            color={isExpanded ? iconTint : colors.text.tertiary}
          />
        </Animated.View>
      </View>

      {isExpanded && (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={[
            s.answerWrap,
            {
              borderTopColor: isDark
                ? 'rgba(255,255,255,0.06)'
                : 'rgba(15,23,42,0.05)',
            },
          ]}
        >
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
    borderRadius: Radius.lg + 2,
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
    borderRadius: Radius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  question: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  chevron: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerWrap: {
    marginTop: Spacing['3'],
    paddingTop: Spacing['3'],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  answer: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    lineHeight: 21,
  },
});
