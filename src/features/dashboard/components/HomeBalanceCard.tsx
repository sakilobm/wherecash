/**
 * @file HomeBalanceCard.tsx
 * @architecture Presentation Layer — Atomic Component
 * @description Calm, elevated stacked hero Balance card for the Home dashboard.
 *   Subtle card layers peeking behind the top edge communicate multiple accounts
 *   without needing a separate dropdown bar.
 */

import React, { memo } from 'react';
import { View, StyleSheet, Pressable, ActivityIndicator, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { Radius, Spacing, FontFamily } from '@constants/index';

interface HomeBalanceCardProps {
  totalBalance: number;
  currency: string;
  symbol: string;
  isLoading: boolean;
  netSavings: number;
  accountCount?: number;
  onManagePress?: () => void;
}

export const HomeBalanceCard = memo(function HomeBalanceCard({
  totalBalance,
  currency,
  symbol,
  isLoading,
  netSavings,
  accountCount = 1,
  onManagePress,
}: HomeBalanceCardProps) {
  const { isDark } = useTheme();
  const hideBalance = usePreferencesStore((s) => s.hideBalance);

  const formattedBalance = totalBalance.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const isNetPositive = netSavings >= 0;

  return (
    <View style={s.stackWrap}>
      {/* Subtle stacked card edges hinting multiple accounts */}
      {accountCount > 1 && (
        <>
          <View
            style={[
              s.stackBack2,
              { backgroundColor: isDark ? 'rgba(56,189,248,0.28)' : 'rgba(16,185,129,0.35)' },
            ]}
          />
          <View
            style={[
              s.stackBack1,
              { backgroundColor: isDark ? 'rgba(167,139,250,0.38)' : 'rgba(99,102,241,0.45)' },
            ]}
          />
        </>
      )}

      <Pressable
        onPress={() => {
          if (onManagePress) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onManagePress();
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={`Available balance ${hideBalance ? 'hidden' : symbol + formattedBalance}. Tap to view accounts.`}
        style={({ pressed }) => [s.cardOuter, { transform: [{ scale: pressed ? 0.988 : 1 }] }]}
      >
        <LinearGradient
          colors={
            isDark
              ? ['#2B2163', '#1D1848', '#151232']
              : ['#6C63FF', '#7C5CFF', '#9333EA']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Soft ambient light orbs */}
        <View style={[s.orbTop, { backgroundColor: isDark ? 'rgba(167,139,250,0.22)' : 'rgba(255,255,255,0.22)' }]} />
        <View style={[s.orbBottom, { backgroundColor: isDark ? 'rgba(56,189,248,0.16)' : 'rgba(56,189,248,0.18)' }]} />

        <View style={s.content}>
          {/* Top row */}
          <View style={s.topRow}>
            <AppText style={s.availableLabel}>Balance</AppText>
            <View style={s.currencyChip}>
              <AppText style={s.currencyText}>{currency}</AppText>
            </View>
          </View>

          {/* Big balance */}
          <View style={s.balanceSection}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginVertical: 8 }} />
            ) : hideBalance ? (
              <AppText variant="numeric" style={s.balanceHidden}>••••••••</AppText>
            ) : (
              <AppText variant="numeric" style={s.balanceAmount} numberOfLines={1} adjustsFontSizeToFit>
                {symbol}{formattedBalance}
              </AppText>
            )}
          </View>

          {/* Bottom row */}
          <View style={s.bottomRow}>
            <View style={s.savingsBadge}>
              <Ionicons
                name={isNetPositive ? 'trending-up' : 'trending-down'}
                size={12}
                color="#FFFFFF"
              />
              <AppText style={s.savingsText} numberOfLines={1}>
                {hideBalance
                  ? 'Hidden'
                  : `${isNetPositive ? '+' : '-'}${symbol}${Math.abs(netSavings).toLocaleString('en-US', { maximumFractionDigits: 0 })} / m`}
              </AppText>
            </View>

            {onManagePress && (
              <View style={s.manageChip}>
                <AppText style={s.manageChipText}>
                  {accountCount > 0 ? `${accountCount} Accounts` : 'Accounts'}
                </AppText>
                <Ionicons name="chevron-forward" size={12} color="#FFFFFF" />
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  stackWrap: {
    position: 'relative',
    marginTop: Spacing['2'],
    marginBottom: Spacing['5'],
    paddingTop: 10,
  },
  stackBack2: {
    position: 'absolute',
    top: 0,
    left: 26,
    right: 26,
    height: 22,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  stackBack1: {
    position: 'absolute',
    top: 5,
    left: 14,
    right: 14,
    height: 22,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  cardOuter: {
    borderRadius: Radius['2xl'] - 4,
    overflow: 'hidden',
    minHeight: 168,
    ...Platform.select({
      ios: { shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 20 },
      android: { elevation: 7 },
    }),
  },
  orbTop: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  orbBottom: {
    position: 'absolute',
    bottom: -55,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing['5'],
    paddingVertical: Spacing['5'],
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  availableLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
  },
  currencyChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  currencyText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  balanceSection: {
    paddingVertical: Spacing['2'],
  },
  balanceAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 34,
    lineHeight: 42,
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  balanceHidden: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
    lineHeight: 42,
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing['2'],
  },
  savingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    flexShrink: 1,
  },
  savingsText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#FFFFFF',
  },
  manageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    flexShrink: 0,
  },
  manageChipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#FFFFFF',
  },
});
