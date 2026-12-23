/**
 * @file FeedbackTypeGrid.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Sleek 2×2 selectable feedback category grid (General, Feature,
 *   Bug report, Appreciation) with spring press physics, soft tinting, and
 *   clean radio check indicators without harsh Android box shadows.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, FontFamily } from '@constants/index';
import type {
  FeedbackTypeId,
  FeedbackTypeOption,
} from '@features/support/data/feedbackData';

interface FeedbackTypeCardProps {
  item: FeedbackTypeOption;
  active: boolean;
  onSelect: (type: FeedbackTypeId) => void;
}

const FeedbackTypeCard = memo(function FeedbackTypeCard({
  item,
  active,
  onSelect,
}: FeedbackTypeCardProps) {
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);
  const tint = item.accentColor;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const unselectedBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const selectedBg = isDark ? tint + '1A' : tint + '0E';

  const unselectedBorder = isDark
    ? 'rgba(255,255,255,0.08)'
    : 'rgba(15,23,42,0.07)';
  const selectedBorder = isDark ? tint + '99' : tint + '88';

  const iconBg = active
    ? tint
    : isDark
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(15,23,42,0.045)';

  return (
    <Animated.View style={[s.cardFlex, animStyle]}>
      <Pressable
        onPress={() => onSelect(item.id)}
        onPressIn={() => {
          scale.value = withSpring(0.96, { damping: 18, stiffness: 320 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 16, stiffness: 280 });
        }}
        accessibilityRole="radio"
        accessibilityState={{ selected: active }}
        style={[
          s.card,
          {
            backgroundColor: active ? selectedBg : unselectedBg,
            borderColor: active ? selectedBorder : unselectedBorder,
            borderWidth: active ? 1.5 : 1,
          },
        ]}
      >
        <View style={s.topRow}>
          <View style={[s.iconBox, { backgroundColor: iconBg }]}>
            <Ionicons
              name={item.icon}
              size={19}
              color={active ? '#FFFFFF' : colors.text.secondary}
            />
          </View>

          <View
            style={[
              s.radio,
              active
                ? { backgroundColor: tint, borderColor: tint }
                : {
                    backgroundColor: 'transparent',
                    borderColor: isDark
                      ? 'rgba(255,255,255,0.18)'
                      : 'rgba(15,23,42,0.16)',
                  },
            ]}
          >
            {active && <Ionicons name="checkmark" size={11} color="#FFFFFF" />}
          </View>
        </View>

        <View style={s.textWrap}>
          <AppText
            variant="labelLG"
            color={active && isDark ? '#FFFFFF' : colors.text.primary}
            style={s.label}
          >
            {item.label}
          </AppText>
          <AppText
            variant="caption"
            color={colors.text.secondary}
            style={s.subtitle}
          >
            {item.subtitle}
          </AppText>
        </View>
      </Pressable>
    </Animated.View>
  );
});

interface FeedbackTypeGridProps {
  types: readonly FeedbackTypeOption[];
  selectedType: FeedbackTypeId;
  onSelect: (type: FeedbackTypeId) => void;
}

export const FeedbackTypeGrid = memo(function FeedbackTypeGrid({
  types,
  selectedType,
  onSelect,
}: FeedbackTypeGridProps) {
  return (
    <View style={s.grid}>
      <View style={s.row}>
        <FeedbackTypeCard
          item={types[0]}
          active={selectedType === types[0].id}
          onSelect={onSelect}
        />
        <FeedbackTypeCard
          item={types[1]}
          active={selectedType === types[1].id}
          onSelect={onSelect}
        />
      </View>
      <View style={s.row}>
        <FeedbackTypeCard
          item={types[2]}
          active={selectedType === types[2].id}
          onSelect={onSelect}
        />
        <FeedbackTypeCard
          item={types[3]}
          active={selectedType === types[3].id}
          onSelect={onSelect}
        />
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  grid: { gap: Spacing['3'] },
  row: { flexDirection: 'row', gap: Spacing['3'] },
  cardFlex: { flex: 1 },
  card: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['4'],
    justifyContent: 'space-between',
    minHeight: 122,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['3'],
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    gap: 2,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14.5,
    lineHeight: 20,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
  },
});
