/**
 * @file ThisMonthOverview.tsx
 * @architecture Presentation Layer — Atomic Component
 * @description Single calm elevated "This Month" summary card grouping
 *   Income | Expenses | Saved with thin vertical dividers and a clean
 *   "Analytics ›" header link. Respects Hide Balance.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { Radius, Spacing, FontFamily } from '@constants/index';

interface ThisMonthOverviewProps {
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  symbol: string;
}

export const ThisMonthOverview = memo(function ThisMonthOverview({
  totalIncome,
  totalExpense,
  netSavings,
  symbol,
}: ThisMonthOverviewProps) {
  const { colors, isDark } = useTheme();
  const hideBalance = usePreferencesStore((s) => s.hideBalance);

  const cardBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
  const dividerCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
  const accent = isDark ? colors.brand.secondary : '#5B52E8';

  const formatAmt = (val: number) =>
    hideBalance ? `${symbol}••••` : `${symbol}${Math.abs(val).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  const savingRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  return (
    <View style={s.container}>
      <View style={s.headerRow}>
        <AppText variant="headingSM" color={colors.text.primary} style={s.title}>
          This Month
        </AppText>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/analytics');
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open analytics"
          style={({ pressed }) => [s.linkBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <AppText style={[s.linkText, { color: accent }]}>Analytics</AppText>
          <Ionicons name="chevron-forward" size={14} color={accent} />
        </Pressable>
      </View>

      <View style={[s.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
        <View style={s.col}>
          <View style={s.labelRow}>
            <View style={[s.dot, { backgroundColor: colors.status.income }]} />
            <AppText style={[s.label, { color: colors.text.secondary }]}>Income</AppText>
          </View>
          <AppText style={[s.value, { color: colors.text.primary }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatAmt(totalIncome)}
          </AppText>
        </View>

        <View style={[s.divider, { backgroundColor: dividerCol }]} />

        <View style={s.col}>
          <View style={s.labelRow}>
            <View style={[s.dot, { backgroundColor: colors.status.expense }]} />
            <AppText style={[s.label, { color: colors.text.secondary }]}>Spent</AppText>
          </View>
          <AppText style={[s.value, { color: colors.text.primary }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatAmt(totalExpense)}
          </AppText>
        </View>

        <View style={[s.divider, { backgroundColor: dividerCol }]} />

        <View style={s.col}>
          <View style={s.labelRow}>
            <View style={[s.dot, { backgroundColor: accent }]} />
            <AppText style={[s.label, { color: colors.text.secondary }]}>
              {hideBalance ? 'Saved' : `Saved ${savingRate}%`}
            </AppText>
          </View>
          <AppText
            style={[s.value, { color: netSavings >= 0 ? colors.status.income : colors.status.expense }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {hideBalance ? `${symbol}••••` : `${netSavings >= 0 ? '' : '-'}${formatAmt(netSavings)}`}
          </AppText>
        </View>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  container: { marginBottom: Spacing['6'] },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['3'],
    paddingHorizontal: 2,
  },
  title: { fontFamily: FontFamily.bold, fontSize: 17, lineHeight: 22 },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  linkText: { fontFamily: FontFamily.semiBold, fontSize: 13 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingVertical: Spacing['4'],
    paddingHorizontal: Spacing['3'],
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  col: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontFamily: FontFamily.medium, fontSize: 12 },
  value: { fontFamily: FontFamily.bold, fontSize: 16, lineHeight: 22 },
  divider: { width: StyleSheet.hairlineWidth, height: 34 },
});
