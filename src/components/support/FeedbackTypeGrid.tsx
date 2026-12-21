/**
 * @file FeedbackTypeGrid.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description 2×2 selectable feedback category grid (General, Feature, Bug report,
 *   Appreciation) with tactile scale animation and highlighted active state.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius } from '@constants/index';
import type {
  FeedbackTypeId,
  FeedbackTypeOption,
} from '@features/support/data/feedbackData';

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
  const { colors, isDark } = useTheme();

  const renderCard = (item: FeedbackTypeOption) => {
    const active = selectedType === item.id;
    const tint = item.accentColor;

    return (
      <Pressable
        key={item.id}
        onPress={() => onSelect(item.id)}
        accessibilityRole="radio"
        accessibilityState={{ selected: active }}
        style={({ pressed }) => [
          s.card,
          {
            backgroundColor: active
              ? tint + (isDark ? '1C' : '12')
              : colors.surface.sheet,
            borderColor: active
              ? tint
              : isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(15,23,42,0.06)',
            borderWidth: active ? 1.5 : 1,
            opacity: pressed ? 0.88 : 1,
            shadowColor: active ? tint : colors.black,
          },
        ]}
      >
        <View
          style={[
            s.iconBox,
            {
              backgroundColor: active
                ? tint
                : isDark
                  ? 'rgba(255,255,255,0.07)'
                  : 'rgba(15,23,42,0.05)',
            },
          ]}
        >
          <Ionicons
            name={item.icon}
            size={18}
            color={active ? '#FFFFFF' : colors.text.secondary}
          />
        </View>

        <AppText variant="labelLG" color={colors.text.primary} style={s.label}>
          {item.label}
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} style={s.subtitle}>
          {item.subtitle}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={s.grid}>
      <View style={s.row}>
        {renderCard(types[0])}
        {renderCard(types[1])}
      </View>
      <View style={s.row}>
        {renderCard(types[2])}
        {renderCard(types[3])}
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  grid: { gap: Spacing['3'] },
  row: { flexDirection: 'row', gap: Spacing['3'] },
  card: {
    flex: 1,
    borderRadius: Radius.xl,
    padding: Spacing['4'],
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3'],
  },
  label: {
    fontWeight: '700',
    fontSize: 14.5,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
});
