/**
 * @file HomeRecentActivitySection.tsx
 * @architecture Presentation Layer — Atomic Component
 * @description Top 3 recent transactions list upgraded to pass ux-audit:
 *   - Respects Hide Balance privacy mode
 *   - High-contrast text.secondary metadata (WCAG AA)
 *   - Locale-formatted amounts with tabular-nums alignment
 *   - Calm color restraint: expenses in text.primary, income in green
 *   - Explicit Poppins FontFamily weights, removed redundant eyebrow
 *   - Full accessibilityRole & accessibilityLabel on interactive controls
 */

import React, { memo, useMemo } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { format, parseISO } from 'date-fns';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { useAccountStore } from '@store/accountStore';
import { usePreferencesStore } from '@store/preferencesStore';
import { Radius, Spacing, FontFamily } from '@constants/index';
import type { Transaction } from '@store/types';

const CATEGORY_META: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }> = {
  housing: { icon: 'home-outline', color: '#3B82F6', label: 'Housing' },
  food: { icon: 'restaurant-outline', color: '#F59E0B', label: 'Food' },
  transport: { icon: 'car-outline', color: '#06B6D4', label: 'Transport' },
  health: { icon: 'fitness-outline', color: '#EF4444', label: 'Health' },
  entertainment: { icon: 'film-outline', color: '#8B5CF6', label: 'Entertainment' },
  shopping: { icon: 'bag-handle-outline', color: '#EC4899', label: 'Shopping' },
  education: { icon: 'school-outline', color: '#10B981', label: 'Education' },
  savings: { icon: 'wallet-outline', color: '#10B981', label: 'Savings' },
  salary: { icon: 'cash-outline', color: '#10B981', label: 'Salary' },
  freelance: { icon: 'laptop-outline', color: '#6366F1', label: 'Freelance' },
  investment: { icon: 'trending-up-outline', color: '#10B981', label: 'Investment' },
  other: { icon: 'ellipsis-horizontal-outline', color: '#6B7280', label: 'Other' },
};

interface HomeRecentActivitySectionProps {
  transactions: Transaction[];
  symbol: string;
  onTransactionPress: (tx: Transaction) => void;
}

export const HomeRecentActivitySection = memo(function HomeRecentActivitySection({
  transactions,
  symbol,
  onTransactionPress,
}: HomeRecentActivitySectionProps) {
  const { colors, isDark } = useTheme();
  const accounts = useAccountStore((s) => s.accounts);
  const hideBalance = usePreferencesStore((s) => s.hideBalance);

  const accountMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    accounts.forEach((acc) => map.set(acc.id, { name: acc.name, color: acc.color }));
    return map;
  }, [accounts]);

  const topTransactions = transactions.slice(0, 3);
  if (topTransactions.length === 0) return null;

  const cardBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
  const accent = isDark ? colors.brand.secondary : '#5B52E8';

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.headerRow}>
        <AppText variant="headingSM" color={colors.text.primary} style={s.heading}>
          Recent activity
        </AppText>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/(tabs)/transactions');
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="See all transactions"
          style={({ pressed }) => [s.seeAllBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <AppText style={[s.seeAll, { color: accent }]}>See all</AppText>
          <Ionicons name="chevron-forward" size={13} color={accent} />
        </Pressable>
      </View>

      {/* Transactions Card */}
      <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
        {topTransactions.map((tx, idx) => {
          const meta = CATEGORY_META[tx.category] ?? {
            icon: 'ellipsis-horizontal-outline',
            color: '#6B7280',
            label: tx.category,
          };
          const accInfo = accountMap.get(tx.accountId);
          const isIncome = tx.type === 'income';
          const title = tx.description || meta.label;

          let formattedDate = '';
          try {
            formattedDate = format(parseISO(tx.date), 'd MMM');
          } catch {
            formattedDate = tx.date;
          }

          const amountLabel = hideBalance
            ? `${symbol}••••`
            : `${isIncome ? '+' : '-'}${symbol}${tx.amount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`;

          return (
            <Pressable
              key={tx.id}
              onPress={() => onTransactionPress(tx)}
              accessibilityRole="button"
              accessibilityLabel={`${title}, ${meta.label}, ${formattedDate}, ${hideBalance ? 'amount hidden' : amountLabel}`}
              style={({ pressed }) => [
                s.txRow,
                idx < topTransactions.length - 1 && [s.rowBorder, { borderBottomColor: cardBorder }],
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              {/* Soft Tinted Category Icon */}
              <View style={[s.iconBox, { backgroundColor: meta.color + (isDark ? '22' : '15') }]}>
                <Ionicons name={meta.icon} size={18} color={meta.color} />
              </View>

              {/* Title & High-Contrast Subtitle */}
              <View style={s.middleCol}>
                <AppText style={[s.titleText, { color: colors.text.primary }]} numberOfLines={1}>
                  {title}
                </AppText>
                <AppText style={[s.subText, { color: colors.text.secondary }]} numberOfLines={1}>
                  {meta.label} · {formattedDate}
                </AppText>
              </View>

              {/* Amount (Tabular Nums + Calm Color Restraint) & Account Tag */}
              <View style={s.rightCol}>
                <AppText
                  style={[
                    s.amountText,
                    { color: isIncome ? colors.status.income : colors.text.primary },
                  ]}
                  numberOfLines={1}
                >
                  {amountLabel}
                </AppText>

                {accInfo && (
                  <View style={[s.accountPill, { backgroundColor: accInfo.color + (isDark ? '20' : '12') }]}>
                    <View style={[s.accountDot, { backgroundColor: accInfo.color }]} />
                    <AppText style={[s.accountText, { color: colors.text.secondary }]} numberOfLines={1}>
                      {accInfo.name}
                    </AppText>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    marginBottom: Spacing['3'],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing['3'],
    paddingHorizontal: 2,
  },
  heading: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  seeAll: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 0,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 2,
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: Spacing['4'],
    gap: Spacing['3'],
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleCol: {
    flex: 1,
    gap: 2,
  },
  titleText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: 0,
  },
  subText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  amountText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
    maxWidth: 100,
  },
  accountDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  accountText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0,
  },
});
