/**
 * @file WeeklySpendingCard.tsx
 * @architecture Presentation Layer — Dashboard Atomic Component
 * @description Compact, refined spending chart card for the Home screen.
 *   - 2-way segmented toggle (Week | Month) instead of a dropdown for 2 choices
 *   - Collapses to a sleek compact empty state when total spending is 0
 *   - Tappable bars with floating tooltip when spending data exists
 *   - Hide Balance aware & high contrast in both Light and Dark themes
 */

import React, { memo, useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { startOfWeek, addDays, format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { useTransactionStore } from '@store/transactionStore';
import { usePreferencesStore } from '@store/preferencesStore';
import { Radius, Spacing, FontFamily } from '@constants/index';

interface BarDatum {
  key: string;
  label: string;
  amount: number;
  isToday?: boolean;
}

interface WeeklySpendingCardProps {
  symbol: string;
  totalIncome: number;
  netSavings: number;
}

export const WeeklySpendingCard = memo(function WeeklySpendingCard({
  symbol,
  totalIncome,
  netSavings,
}: WeeklySpendingCardProps) {
  const { colors, isDark } = useTheme();
  const transactions = useTransactionStore((s) => s.transactions);
  const hideBalance = usePreferencesStore((s) => s.hideBalance);

  const [mode, setMode] = useState<'week' | 'month'>('week');

  const { bars, totalSpent, defaultActiveIdx } = useMemo(() => {
    const now = new Date();
    const todayKey = format(now, 'yyyy-MM-dd');

    if (mode === 'week') {
      const monday = startOfWeek(now, { weekStartsOn: 1 });
      const days: BarDatum[] = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(monday, i);
        const key = format(d, 'yyyy-MM-dd');
        return {
          key,
          label: format(d, 'EEEEE'),
          amount: 0,
          isToday: key === todayKey,
        };
      });

      const indexByKey = new Map(days.map((d, i) => [d.key, i]));
      let sum = 0;

      for (const tx of transactions) {
        if (tx.type !== 'expense') continue;
        const idx = indexByKey.get(tx.date.slice(0, 10));
        if (idx !== undefined) {
          days[idx].amount += tx.amount;
          sum += tx.amount;
        }
      }

      let bestIdx = days.findIndex((d) => d.isToday);
      if (bestIdx === -1 || days[bestIdx].amount === 0) {
        let maxVal = 0;
        days.forEach((d, i) => {
          if (d.amount > maxVal) {
            maxVal = d.amount;
            bestIdx = i;
          }
        });
      }
      return { bars: days, totalSpent: sum, defaultActiveIdx: Math.max(0, bestIdx) };
    }

    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const weeks: BarDatum[] = [
      { key: 'w1', label: 'W1', amount: 0 },
      { key: 'w2', label: 'W2', amount: 0 },
      { key: 'w3', label: 'W3', amount: 0 },
      { key: 'w4', label: 'W4', amount: 0 },
    ];
    let sum = 0;

    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      let d: Date;
      try {
        d = parseISO(tx.date);
      } catch {
        continue;
      }
      if (d < monthStart || d > monthEnd) continue;
      const bucket = Math.min(3, Math.floor((d.getDate() - 1) / 7));
      weeks[bucket].amount += tx.amount;
      sum += tx.amount;
    }

    const currentBucket = Math.min(3, Math.floor((now.getDate() - 1) / 7));
    return { bars: weeks, totalSpent: sum, defaultActiveIdx: currentBucket };
  }, [transactions, mode]);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const activeIdx = selectedIdx !== null && selectedIdx < bars.length ? selectedIdx : defaultActiveIdx;
  const maxAmount = Math.max(...bars.map((b) => b.amount), 1);

  const selectMode = useCallback((next: 'week' | 'month') => {
    if (next === mode) return;
    Haptics.selectionAsync();
    setSelectedIdx(null);
    setMode(next);
  }, [mode]);

  const handleBarPress = useCallback((idx: number) => {
    Haptics.selectionAsync();
    setSelectedIdx(idx);
  }, []);

  const formatAmt = (val: number) =>
    hideBalance
      ? `${symbol}••••`
      : `${symbol}${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  const accent = isDark ? colors.brand.secondary : '#6C63FF';
  const mutedBar = isDark ? 'rgba(167,139,250,0.22)' : '#EAE6FF';
  const cardBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
  const segmentBg = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)';
  const activeSegBg = isDark ? accent + '30' : '#FFFFFF';
  const tooltipBg = isDark ? '#F1F5F9' : '#0F172A';
  const tooltipText = isDark ? '#0F172A' : '#FFFFFF';

  const BAR_MAX_H = 58;
  const BAR_MIN_H = 10;

  return (
    <View style={[s.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
      {/* Header Row with 2-way Segmented Switch */}
      <View style={s.headerRow}>
        <View style={s.titleBlock}>
          <AppText style={[s.eyebrow, { color: colors.text.secondary }]}>
            {mode === 'week' ? 'Spent this week' : 'Spent this month'}
          </AppText>
          <AppText style={[s.totalAmount, { color: colors.text.primary }]} numberOfLines={1} adjustsFontSizeToFit>
            {hideBalance
              ? `${symbol}••••`
              : `${symbol}${totalSpent.toLocaleString('en-US', { minimumFractionDigits: totalSpent % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`}
          </AppText>
        </View>

        {/* Crisp 2-option Segmented Toggle (Week | Month) */}
        <View style={[s.segmentWrap, { backgroundColor: segmentBg }]}>
          {(['week', 'month'] as const).map((opt) => {
            const active = mode === opt;
            return (
              <Pressable
                key={opt}
                onPress={() => selectMode(opt)}
                hitSlop={4}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  s.segmentBtn,
                  active && [
                    s.segmentActive,
                    { backgroundColor: activeSegBg },
                  ],
                ]}
              >
                <AppText
                  style={[
                    s.segmentText,
                    {
                      color: active ? (isDark ? '#FFFFFF' : accent) : colors.text.secondary,
                      fontFamily: active ? FontFamily.bold : FontFamily.medium,
                    },
                  ]}
                >
                  {opt === 'week' ? 'W' : 'M'}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Compact Empty State when 0 spent — saves vertical space */}
      {totalSpent === 0 ? (
        <Animated.View
          key={`empty-${mode}`}
          entering={FadeIn.duration(200)}
          style={[
            s.emptyRow,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.035)' : '#F7F6FD',
              borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(108,99,255,0.14)',
            },
          ]}
        >
          <View style={[s.emptyIcon, { backgroundColor: accent + (isDark ? '22' : '14') }]}>
            <Ionicons name="bar-chart-outline" size={16} color={accent} />
          </View>
          <AppText style={[s.emptyText, { color: colors.text.secondary }]}>
            No spending yet {mode === 'week' ? 'this week' : 'this month'}
          </AppText>
        </Animated.View>
      ) : (
        /* Interactive Bar Chart */
        <View style={s.chartArea}>
          {bars.map((bar, idx) => {
            const isActive = idx === activeIdx;
            const height =
              bar.amount > 0
                ? Math.max(BAR_MIN_H + 4, (bar.amount / maxAmount) * BAR_MAX_H)
                : BAR_MIN_H;

            return (
              <Pressable
                key={bar.key}
                onPress={() => handleBarPress(idx)}
                accessibilityRole="button"
                accessibilityLabel={`${bar.label}: ${formatAmt(bar.amount)}`}
                style={s.barCol}
              >
                <View style={s.tooltipSlot}>
                  {isActive && (
                    <Animated.View
                      key={`${mode}-${idx}-${bar.amount}`}
                      entering={FadeIn.duration(150)}
                      style={[s.tooltip, { backgroundColor: tooltipBg }]}
                    >
                      <AppText style={[s.tooltipText, { color: tooltipText }]} numberOfLines={1}>
                        {formatAmt(bar.amount)}
                      </AppText>
                    </Animated.View>
                  )}
                </View>

                <View style={[s.barTrack, { height: BAR_MAX_H }]}>
                  <View
                    style={[
                      s.barFill,
                      {
                        height,
                        backgroundColor: isActive ? accent : mutedBar,
                        width: mode === 'week' ? 22 : 34,
                      },
                    ]}
                  />
                </View>

                <AppText
                  style={[
                    s.barLabel,
                    {
                      color: isActive ? accent : colors.text.secondary,
                      fontFamily: isActive ? FontFamily.bold : FontFamily.medium,
                    },
                  ]}
                >
                  {bar.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Compact, Clean Footer */}
      <View
        style={[
          s.footerRow,
          { borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)' },
        ]}
      >
        <View style={s.footerStats}>
          <View style={s.statChip}>
            <Ionicons name="arrow-up" size={12} color={colors.status.income} />
            <AppText style={[s.footerText, { color: colors.text.primary }]}>
              In {formatAmt(totalIncome)}
            </AppText>
          </View>
          <View style={s.statChip}>
            <Ionicons
              name={netSavings >= 0 ? 'sparkles-outline' : 'trending-down'}
              size={12}
              color={netSavings >= 0 ? accent : colors.status.expense}
            />
            <AppText style={[s.footerText, { color: colors.text.primary }]}>
              Net{' '}
              {hideBalance
                ? `${symbol}••••`
                : `${netSavings >= 0 ? '' : '-'}${formatAmt(Math.abs(netSavings))}`}
            </AppText>
          </View>
        </View>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/analytics');
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open full analytics"
          style={({ pressed }) => [s.analyticsLink, { opacity: pressed ? 0.65 : 1 }]}
        >
          <AppText style={[s.analyticsText, { color: accent }]}>Analytics</AppText>
          <Ionicons name="chevron-forward" size={13} color={accent} />
        </Pressable>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  card: {
    borderRadius: Radius['2xl'] - 6,
    borderWidth: 1,
    paddingHorizontal: Spacing['4'] + 2,
    paddingTop: Spacing['4'],
    paddingBottom: Spacing['3'],
    marginBottom: Spacing['5'],
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.05, shadowRadius: 14 },
      android: { elevation: 2 },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['3'],
    gap: Spacing['2'],
  },
  titleBlock: { gap: 1, flex: 1 },
  eyebrow: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  totalAmount: { fontFamily: FontFamily.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  segmentWrap: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    flexShrink: 0,
  },
  segmentBtn: {
    minWidth: 32,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segmentActive: {
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3 },
      android: { elevation: 1 },
    }),
  },
  segmentText: {
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'] + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: Spacing['3'] + 2,
    paddingVertical: Spacing['3'],
    marginBottom: Spacing['3'],
  },
  emptyIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: 12.5,
    lineHeight: 17,
    letterSpacing: 0,
    flex: 1,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: Spacing['3'],
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  tooltipSlot: {
    height: 22,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  tooltip: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    minWidth: 38,
    alignItems: 'center',
  },
  tooltipText: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    lineHeight: 14,
  },
  barTrack: {
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    borderRadius: 8,
  },
  barLabel: {
    fontSize: 11.5,
    lineHeight: 15,
    letterSpacing: 0,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing['2'] + 2,
    gap: Spacing['2'],
  },
  footerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'] + 2,
    flex: 1,
    flexShrink: 1,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  analyticsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
    paddingLeft: Spacing['2'],
    paddingVertical: 2,
  },
  analyticsText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
});
