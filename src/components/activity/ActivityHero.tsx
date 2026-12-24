/**
 * @file ActivityHero.tsx
 * @architecture Presentation Layer — UI Component
 * @description Calm, cohesive gradient summary card for the Activity screen
 *   matching HomeBalanceCard's visual language. Removes the stressful red-wall
 *   numbers & bottom stripe in favor of refined white-on-violet clarity.
 * @associatedFiles src/features/transactions/hooks/useActivityScreen.ts,
 *   src/app/(tabs)/transactions.tsx
 */

import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { AppHeader } from '@components/AppHeader';
import { useTheme } from '@hooks/useTheme';
import { useFormatCurrency } from '@hooks/useFormatCurrency';
import { usePreferencesStore } from '@store/preferencesStore';
import { Spacing, Radius, FontFamily } from '@constants/index';

export interface SummaryData { income: number; expense: number; count: number }

interface Props {
  summary: SummaryData;
  monthLabel: string;
  showSummaryCard?: boolean;
}

export const ActivityHero = React.memo(function ActivityHero({
  summary,
  monthLabel,
  showSummaryCard = true,
}: Props) {
  const { colors, isDark } = useTheme();
  const { symbol } = useFormatCurrency();
  const hideBalance = usePreferencesStore((s) => s.hideBalance);
  const net = summary.income - summary.expense;

  const countText = summary.count > 0
    ? `${summary.count} ${summary.count === 1 ? 'transaction' : 'transactions'}`
    : undefined;
  const formatVal = (val: number, prefix: string) =>
    hideBalance
      ? `${symbol}••••`
      : `${prefix}${symbol}${Math.abs(val).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  const positiveColor = isDark ? '#6EE7B7' : '#059669';
  const negativeColor = isDark ? '#FCD34D' : '#B45309';
  const labelColor = isDark ? 'rgba(226,232,240,0.72)' : '#52526B';
  const valueColor = isDark ? '#F8FAFC' : colors.text.primary;
  const dividerColor = isDark ? 'rgba(148,163,184,0.20)' : 'rgba(91,82,232,0.14)';

  return (
    <View>
      {/* ── Shared Hero Header ── */}
      <AppHeader
        title="Activity"
        screenLabel="Monthly Overview"
        chipLabel={monthLabel}
        chipIcon="calendar-outline"
        chipCaption={countText}
        chipTone="indigo"
        accentLine={false}
      />

      {/* ── Calm Tinted Summary Card (hidden when no transactions exist yet) ── */}
      {showSummaryCard && (
        <Animated.View
          entering={FadeIn.duration(320)}
          style={[
            s.card,
            {
              borderColor: isDark ? 'rgba(167,139,250,0.18)' : 'rgba(91,82,232,0.12)',
              shadowColor: isDark ? '#000000' : '#5B52E8',
            },
          ]}
        >
          <LinearGradient
            colors={
              isDark
                ? ['#1E2238', '#1A1F33', '#171C2D']
                : ['#F4F2FF', '#ECEAFF', '#EAF3FF']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Subtle ambient orbs */}
          <View style={[s.orbTop, { backgroundColor: isDark ? 'rgba(167,139,250,0.10)' : 'rgba(124,92,255,0.08)' }]} />
          <View style={[s.orbBottom, { backgroundColor: isDark ? 'rgba(56,189,248,0.07)' : 'rgba(56,189,248,0.10)' }]} />

          <View style={s.statsRow}>
            {/* Income */}
            <View style={s.statItem}>
              <View style={s.statLabelRow}>
                <Ionicons name="arrow-up-circle" size={13} color={positiveColor} />
                <AppText style={[s.statLabel, { color: labelColor }]}>Income</AppText>
              </View>
              <AppText
                style={[s.statValue, { color: valueColor }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formatVal(summary.income, '+')}
              </AppText>
            </View>

            <View style={[s.divider, { backgroundColor: dividerColor }]} />

            {/* Spent */}
            <View style={s.statItem}>
              <View style={s.statLabelRow}>
                <Ionicons name="arrow-down-circle" size={13} color={labelColor} />
                <AppText style={[s.statLabel, { color: labelColor }]}>Spent</AppText>
              </View>
              <AppText
                style={[s.statValue, { color: valueColor }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formatVal(summary.expense, '')}
              </AppText>
            </View>

            <View style={[s.divider, { backgroundColor: dividerColor }]} />

            {/* Net */}
            <View style={s.statItem}>
              <View style={s.statLabelRow}>
                <Ionicons
                  name={net >= 0 ? 'trending-up' : 'trending-down'}
                  size={13}
                  color={net >= 0 ? positiveColor : negativeColor}
                />
                <AppText style={[s.statLabel, { color: labelColor }]}>Net</AppText>
              </View>
              <AppText
                style={[s.statValue, { color: net >= 0 ? positiveColor : valueColor }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formatVal(net, net >= 0 ? '+' : '-')}
              </AppText>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
});

const s = StyleSheet.create({
  card: {
    marginHorizontal: Spacing['5'],
    borderRadius: Radius['2xl'] - 6,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  orbTop: {
    position: 'absolute',
    top: -36,
    right: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  orbBottom: {
    position: 'absolute',
    bottom: -44,
    left: -20,
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing['5'],
    paddingHorizontal: Spacing['3'],
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 4,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  statValue: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 34,
  },
});
