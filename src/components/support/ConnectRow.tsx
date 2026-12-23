/**
 * @file ConnectRow.tsx
 * @architecture Presentation Layer — Atomic UI Widget
 * @description Sleek, compact navigation row for the About screen Connect card,
 *   using crisp monochrome-tinted icon badges and balanced editorial spacing.
 */

import React, { memo, type ComponentProps } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface ConnectRowProps {
  icon: IoniconName;
  label: string;
  onPress: () => void;
  isLast?: boolean;
}

export const ConnectRow = memo(function ConnectRow({
  icon,
  label,
  onPress,
  isLast = false,
}: ConnectRowProps) {
  const { colors, isDark } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: isDark
            ? 'rgba(255,255,255,0.07)'
            : 'rgba(15,23,42,0.06)',
        },
        {
          backgroundColor: pressed
            ? isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(15,23,42,0.025)'
            : 'transparent',
        },
      ]}
    >
      <View
        style={[
          s.iconBox,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.07)'
              : 'rgba(15,23,42,0.045)',
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={isDark ? colors.text.primary : '#1E293B'}
        />
      </View>

      <AppText variant="labelLG" color={colors.text.primary} style={s.label}>
        {label}
      </AppText>

      <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
    </Pressable>
  );
});

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'] + 2,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'] + 3,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 20,
  },
});
