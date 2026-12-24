/**
 * @file HomeQuickActions.tsx
 * @architecture Presentation Layer — Atomic Component
 * @description Calm, unified quick-action buttons inspired by modern fintech apps.
 *   Uses soft neutral cards with subtle accent icons (no loud competing borders).
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, FontFamily } from '@constants/index';

export interface QuickActionItem {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  gradient: [string, string];
  action: () => void;
}

interface HomeQuickActionsProps {
  actions: QuickActionItem[];
}

export const HomeQuickActions = memo(function HomeQuickActions({ actions }: HomeQuickActionsProps) {
  const { colors, isDark } = useTheme();
  const accent = isDark ? colors.brand.secondary : '#5B52E8';
  const tileBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const innerBg = isDark ? 'rgba(167,139,250,0.14)' : 'rgba(108,99,255,0.09)';

  return (
    <View style={s.container}>
      {actions.map((item) => (
        <Pressable
          key={item.key}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            item.action();
          }}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          style={({ pressed }) => [
            s.actionItem,
            {
              transform: [{ scale: pressed ? 0.94 : 1 }],
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View
            style={[
              s.buttonCard,
              {
                backgroundColor: tileBg,
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)',
              },
            ]}
          >
            <View style={[s.iconBox, { backgroundColor: innerBg }]}>
              <Ionicons name={item.icon} size={22} color={accent} />
            </View>
          </View>

          <AppText
            style={[s.label, { color: colors.text.primary }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
          >
            {item.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing['6'],
    paddingHorizontal: 2,
  },
  actionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  buttonCard: {
    width: 60,
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    width: '100%',
    paddingVertical: 1,
  },
});
