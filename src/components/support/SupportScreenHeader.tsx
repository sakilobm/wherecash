/**
 * @file SupportScreenHeader.tsx
 * @architecture Presentation Layer — Shared UI Component
 * @description Clean, minimal top navigation header with animated back button
 *   and optional title for About, Help Center, Feedback, and Rate screens.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius } from '@constants/index';

interface SupportScreenHeaderProps {
  title?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export const SupportScreenHeader = memo(function SupportScreenHeader({
  title,
  onBack,
  rightSlot,
}: SupportScreenHeaderProps) {
  const { colors, isDark } = useTheme();

  return (
    <View style={s.container}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={({ pressed }) => [
          s.backBtn,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(0,0,0,0.04)',
            borderColor: isDark
              ? 'rgba(255,255,255,0.09)'
              : 'rgba(0,0,0,0.06)',
            opacity: pressed ? 0.65 : 1,
          },
        ]}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text.primary} />
      </Pressable>

      {title ? (
        <AppText variant="headingSM" color={colors.text.primary} style={s.title}>
          {title}
        </AppText>
      ) : (
        <View style={s.spacer} />
      )}

      <View style={s.right}>{rightSlot ?? null}</View>
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['5'],
    paddingVertical: Spacing['3'],
    gap: Spacing['3'],
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  spacer: {
    flex: 1,
  },
  right: {
    minWidth: 38,
    alignItems: 'flex-end',
  },
});
