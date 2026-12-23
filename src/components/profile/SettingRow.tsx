/**
 * @file SettingRow.tsx
 * @architecture Presentation Layer — Atomic UI Row
 * @description Refined, calm settings row for Profile. Uses subtle monochrome
 *   icon badges (reserving semantic tint strictly for destructive actions) and
 *   crisp Poppins typography with smooth press feedback.
 */

import React, { type ComponentProps } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  icon: IoniconName;
  /** Optional semantic color; used only when `destructive` is true or explicitly tinted. */
  iconColor?: string;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  isLast?: boolean;
  /** Kept optional for backwards compatibility. */
  animDelay?: number;
  /** Highlights dangerous actions (e.g. Clear All Data) in soft semantic red. */
  destructive?: boolean;
}

export const SettingRow = React.memo(function SettingRow({
  icon,
  iconColor,
  label,
  subtitle,
  onPress,
  right,
  isLast = false,
  destructive = false,
}: Props) {
  const { colors, isDark } = useTheme();

  const resolvedIconColor = destructive
    ? colors.status.expense
    : iconColor
      ? iconColor
      : isDark
        ? colors.text.primary
        : '#1E293B';

  const iconBg = destructive
    ? colors.status.expense + (isDark ? '20' : '12')
    : iconColor
      ? iconColor + (isDark ? '20' : '14')
      : isDark
        ? 'rgba(255,255,255,0.06)'
        : 'rgba(15,23,42,0.045)';

  return (
    <Pressable
      onPress={() => {
        if (onPress) {
          Haptics.selectionAsync();
          onPress();
        }
      }}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={subtitle ? `${label}, ${subtitle}` : label}
      style={({ pressed }) => [
        s.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: isDark
            ? 'rgba(255,255,255,0.06)'
            : 'rgba(15,23,42,0.055)',
        },
        onPress &&
          pressed && {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(15,23,42,0.025)',
          },
      ]}
    >
      {/* Calm monochrome icon badge */}
      <View style={[s.iconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={resolvedIconColor} />
      </View>

      {/* Text */}
      <View style={s.body}>
        <AppText
          variant="labelLG"
          color={destructive ? colors.status.expense : colors.text.primary}
          style={s.label}
        >
          {label}
        </AppText>
        {subtitle && (
          <AppText
            variant="caption"
            color={colors.text.tertiary}
            style={s.subtitle}
          >
            {subtitle}
          </AppText>
        )}
      </View>

      {/* Right slot */}
      {right !== undefined ? (
        right
      ) : onPress ? (
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.text.tertiary}
        />
      ) : null}
    </Pressable>
  );
});

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'] + 2,
    paddingVertical: Spacing['3'] + 3,
    paddingHorizontal: Spacing['4'],
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: { flex: 1, gap: 1 },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
  },
});
