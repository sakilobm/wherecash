/**
 * @file SupportScreenHeader.tsx
 * @architecture Presentation Layer — Shared UI Component
 * @description Clean, minimal top navigation header with tactile back button
 *   and crisp Poppins title for About, Help Center, Feedback, and Rate screens.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';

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
              : 'rgba(255,255,255,0.9)',
            borderColor: isDark
              ? 'rgba(255,255,255,0.09)'
              : 'rgba(15,23,42,0.07)',
            opacity: pressed ? 0.65 : 1,
          },
        ]}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text.primary} />
      </Pressable>

      {title ? (
        <AppText
          variant="headingSM"
          color={colors.text.primary}
          style={s.title}
        >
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
    paddingTop: Spacing['2'],
    paddingBottom: Spacing['3'],
    gap: Spacing['3'],
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  spacer: {
    flex: 1,
  },
  right: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
});
