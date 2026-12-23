/**
 * @file PinPad.tsx
 * @architecture Presentation Layer — Atomic Security UI
 * @description Modern, tactile 4-digit PIN entry pad with animated dot indicators,
 *   shake feedback on invalid PIN, crisp Poppins digits, and accessibility labels.
 */

import React, { memo, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, FontFamily } from '@constants/index';

interface PinPadProps {
  value: string;
  onChange: (next: string) => void;
  error?: string | null;
  shakeKey?: number;
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
] as const;

export const PinPad = memo(function PinPad({
  value,
  onChange,
  error,
  shakeKey = 0,
}: PinPadProps) {
  const { colors, isDark } = useTheme();
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (shakeKey > 0) {
      translateX.value = withSequence(
        withTiming(-10, { duration: 45 }),
        withTiming(10, { duration: 45 }),
        withTiming(-8, { duration: 45 }),
        withTiming(8, { duration: 45 }),
        withTiming(0, { duration: 45 })
      );
    }
  }, [shakeKey]);

  const dotsStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleDigit = (key: string) => {
    if (key === 'del') {
      Haptics.selectionAsync();
      onChange(value.slice(0, -1));
      return;
    }
    if (!key || value.length >= 4) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(value + key);
  };

  const accent = isDark ? colors.brand.secondary : colors.brand.accent;
  const keyBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)';

  return (
    <View style={s.wrap}>
      {/* Dots */}
      <Animated.View style={[s.dotsRow, dotsStyle]}>
        {[0, 1, 2, 3].map((i) => {
          const filled = i < value.length;
          return (
            <View
              key={i}
              style={[
                s.dot,
                {
                  backgroundColor: filled
                    ? error
                      ? colors.status.expense
                      : accent
                    : 'transparent',
                  borderColor: error
                    ? colors.status.expense
                    : filled
                      ? accent
                      : isDark
                        ? 'rgba(255,255,255,0.22)'
                        : 'rgba(15,23,42,0.2)',
                },
              ]}
            />
          );
        })}
      </Animated.View>

      {error ? (
        <AppText variant="caption" color={colors.status.expense} style={s.errorText}>
          {error}
        </AppText>
      ) : (
        <View style={s.errorSpacer} />
      )}

      {/* Keypad */}
      <View style={s.grid}>
        {KEYS.map((row, rIdx) => (
          <View key={`pin-row-${rIdx}`} style={s.row}>
            {row.map((digit, cIdx) => {
              if (!digit) return <View key={`pin-empty-${rIdx}-${cIdx}`} style={s.keyEmpty} />;
              const isDel = digit === 'del';
              return (
                <Pressable
                  key={`pin-key-${digit}`}
                  onPress={() => handleDigit(digit)}
                  accessibilityRole="button"
                  accessibilityLabel={isDel ? 'Delete digit' : digit}
                  style={({ pressed }) => [
                    s.key,
                    {
                      backgroundColor: isDel ? 'transparent' : keyBg,
                      opacity: pressed ? 0.6 : 1,
                    },
                  ]}
                >
                  {isDel ? (
                    <Ionicons
                      name="backspace-outline"
                      size={24}
                      color={colors.text.primary}
                    />
                  ) : (
                    <AppText style={[s.digit, { color: colors.text.primary }]}>
                      {digit}
                    </AppText>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  wrap: { alignItems: 'center', width: '100%' },
  dotsRow: { flexDirection: 'row', gap: 18, marginBottom: Spacing['3'] },
  dot: { width: 15, height: 15, borderRadius: 7.5, borderWidth: 1.5 },
  errorText: { fontFamily: FontFamily.medium, fontSize: 12.5, height: 20, marginBottom: Spacing['4'] },
  errorSpacer: { height: 20, marginBottom: Spacing['4'] },
  grid: { gap: 14, width: '100%', maxWidth: 280 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 14 },
  keyEmpty: { width: 74, height: 64 },
  key: {
    width: 74,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: FontFamily.semiBold, fontSize: 25, lineHeight: 30 },
});
