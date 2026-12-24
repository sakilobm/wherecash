/**
 * @file index.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Calm, elevated 5-zone Home dashboard:
 *   1. Ambient gradient canvas + Header (Avatar, Greeting, Eye Privacy, Bell)
 *   2. Stacked Hero Balance Card (with Accounts shortcut)
 *   3. 4 calm unified Quick Actions
 *   4. Grouped This Month card (with Analytics › link)
 *   5. Top 3 Recent Activity (with See all › link)
 * @associatedFiles src/features/dashboard/hooks/useHomeScreen.ts
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { useHomeScreen } from '@features/dashboard/hooks/useHomeScreen';
import { useSplashStore } from '@store/splashStore';
import { useNotificationStore } from '@store/notificationStore';
import { usePreferencesStore } from '@store/preferencesStore';
import { getAvatar } from '@constants/avatars';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Layout, FontFamily } from '@constants/index';

import { AppText } from '@components/AppText';
import { EmptyState } from '@components/EmptyState';
import { HomeSetupPrompt } from '@components/home/HomeSetupPrompt';
import { QuickAddSheet } from '@components/home/QuickAddSheet';
import { TransferSheet } from '@components/home/TransferSheet';
import { EditTransactionSheet } from '@components/transactions/EditTransactionSheet';

import { HomeBalanceCard } from '@features/dashboard/components/HomeBalanceCard';
import { HomeQuickActions } from '@features/dashboard/components/HomeQuickActions';
import { WeeklySpendingCard } from '@features/dashboard/components/WeeklySpendingCard';
import { HomeRecentActivitySection } from '@features/dashboard/components/HomeRecentActivitySection';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const setAppReady = useSplashStore((s) => s.setAppReady);
  const hideBalance = usePreferencesStore((s) => s.hideBalance);
  const toggleHideBalance = usePreferencesStore((s) => s.toggleHideBalance);

  useEffect(() => {
    setAppReady(true);
  }, [setAppReady]);

  const {
    dashboard,
    user,
    symbol,
    addSheet,
    transferSheet,
    quickActions,
    handleTransactionPress,
    editingTransaction,
    setEditingTransaction,
  } = useHomeScreen();

  const unreadCount = useNotificationStore((s) =>
    s.notifications.reduce((count, n) => (n.isRead ? count : count + 1), 0)
  );
  const { data, isLoading, isError, isEmpty, refresh } = dashboard;
  const avatar = getAvatar(user.avatarId);

  const iconBtnStyle = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.92)',
    borderColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.06)',
  };

  if (isError) {
    return (
      <SafeAreaView style={[s.safeArea, { backgroundColor: colors.background.primary }]}>
        <EmptyState emoji="⚠️" title="Something went wrong" subtitle="Pull down to retry" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.safeArea, { backgroundColor: colors.background.primary }]} edges={['top']}>
      {/* ── Calm Ambient Background Gradient + Soft Blurred Aurora Glows ── */}
      <LinearGradient
        colors={
          isDark
            ? ['#151232', '#0D1224', colors.background.primary]
            : ['#EAE6FF', '#F3F4FD', colors.background.primary]
        }
        locations={[0, 0.35, 0.65]}
        style={s.ambientBg}
        pointerEvents="none"
      />
      <View pointerEvents="none" style={s.auroraOverlay}>
        <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id="glowMid" cx="85%" cy="46%" r="52%">
              <Stop offset="0%" stopColor={isDark ? '#6C63FF' : '#8B7BFF'} stopOpacity={isDark ? 0.20 : 0.16} />
              <Stop offset="45%" stopColor={isDark ? '#6C63FF' : '#A78BFA'} stopOpacity={isDark ? 0.08 : 0.07} />
              <Stop offset="100%" stopColor={isDark ? '#6C63FF' : '#A78BFA'} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="glowBottom" cx="12%" cy="82%" r="55%">
              <Stop offset="0%" stopColor={isDark ? '#38BDF8' : '#7DD3FC'} stopOpacity={isDark ? 0.16 : 0.18} />
              <Stop offset="45%" stopColor={isDark ? '#38BDF8' : '#BAE6FD'} stopOpacity={isDark ? 0.06 : 0.07} />
              <Stop offset="100%" stopColor={isDark ? '#38BDF8' : '#BAE6FD'} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="800" fill="url(#glowMid)" />
          <Rect x="0" y="0" width="400" height="800" fill="url(#glowBottom)" />
        </Svg>
      </View>

      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: Layout.tabBarHeight + Spacing['8'] }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && data !== null}
            onRefresh={refresh}
            tintColor={isDark ? colors.brand.secondary : colors.text.brand}
          />
        }
      >
        {/* ── Zone 1: Clean Header (Avatar + Greeting | Eye + Bell) ── */}
        <View style={s.header}>
          <LinearGradient colors={avatar.gradient} style={s.avatar}>
            <AppText style={s.avatarEmoji}>{avatar.emoji}</AppText>
          </LinearGradient>

          <View style={s.greetingBlock}>
            <AppText variant="caption" color={colors.text.secondary} style={s.greetingSub}>
              Good day
            </AppText>
            <AppText variant="headingSM" color={colors.text.primary} style={s.greetingName}>
              {user.firstName} 👋
            </AppText>
          </View>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleHideBalance();
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hideBalance ? 'Show balances' : 'Hide balances'}
            style={({ pressed }) => [s.iconBtn, iconBtnStyle, { opacity: pressed ? 0.72 : 1 }]}
          >
            <Ionicons
              name={hideBalance ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={colors.text.primary}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/notifications');
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            style={({ pressed }) => [s.iconBtn, iconBtnStyle, { opacity: pressed ? 0.72 : 1 }]}
          >
            <Ionicons
              name={unreadCount > 0 ? 'notifications' : 'notifications-outline'}
              size={19}
              color={unreadCount > 0 ? (isDark ? colors.brand.secondary : colors.text.brand) : colors.text.primary}
            />
            {unreadCount > 0 && (
              <View style={[s.bellBadge, { backgroundColor: colors.status.expense, borderColor: colors.background.primary }]}>
                <AppText style={s.bellBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</AppText>
              </View>
            )}
          </Pressable>
        </View>

        {/* ── Zone 2: Stacked Hero Balance Card ── */}
        <HomeBalanceCard
          totalBalance={data?.totalBalance ?? 0}
          currency={user.currency}
          symbol={symbol}
          isLoading={isLoading && data === null}
          netSavings={data?.monthSummary?.netSavings ?? 0}
          accountCount={data?.accounts?.length ?? 0}
          onManagePress={() => router.push('/accounts')}
        />

        {/* ── Zone 3: Calm Unified Quick Actions ── */}
        <HomeQuickActions actions={quickActions} />

        {/* ── Content or First Time Setup ── */}
        {isEmpty ? (
          <View style={s.emptyWrap}>
            <HomeSetupPrompt onLogExpense={() => addSheet.open('expense')} />
          </View>
        ) : (
          <>
            {/* ── Zone 4: Interactive Weekly / Monthly Spending Chart (+ Analytics ›) ── */}
            <WeeklySpendingCard
              symbol={symbol}
              totalIncome={data?.monthSummary?.totalIncome ?? 0}
              netSavings={data?.monthSummary?.netSavings ?? 0}
            />

            {/* ── Zone 5: Top 3 Recent Activity (+ See all ›) ── */}
            {data && data.recentTransactions.length > 0 && (
              <HomeRecentActivitySection
                transactions={data.recentTransactions}
                symbol={symbol}
                onTransactionPress={handleTransactionPress}
              />
            )}
          </>
        )}
      </ScrollView>

      {/* ── Modular Bottom Sheets (lazy-mounted only when open) ── */}
      {addSheet.isVisible && (
        <QuickAddSheet visible initialType={addSheet.type} onClose={addSheet.close} />
      )}
      {transferSheet.isVisible && (
        <TransferSheet visible onClose={transferSheet.close} />
      )}
      {!!editingTransaction && (
        <EditTransactionSheet visible transaction={editingTransaction} onClose={() => setEditingTransaction(null)} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1 },
  ambientBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 460,
  },
  auroraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scroll: { paddingHorizontal: Spacing['5'], paddingTop: Spacing['3'] },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing['5'], gap: Spacing['2'] + 2 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginRight: 2 },
  avatarEmoji: { fontSize: 22, lineHeight: 28 },
  greetingBlock: { flex: 1, gap: 1 },
  greetingSub: { fontFamily: FontFamily.medium, fontSize: 12 },
  greetingName: { fontFamily: FontFamily.bold, fontSize: 18, lineHeight: 24 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
      android: { elevation: 1 },
    }),
  },
  bellBadge: { position: 'absolute', top: -1, right: -1, minWidth: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, borderWidth: 1.5 },
  bellBadgeText: { fontSize: 9, fontFamily: FontFamily.extraBold, lineHeight: 11, textAlign: 'center', color: '#FFFFFF', includeFontPadding: false },
  emptyWrap: { marginTop: Spacing['6'] },
});
