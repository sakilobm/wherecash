/**
 * @file notifications.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Notifications & Reminders Screen. Pure declarative orchestrator:
 *   reads a single contract from useNotificationsScreen and renders virtualized
 *   FlatLists for Inbox and Reminders to guarantee smooth 60/120fps scrolling.
 * @associatedFiles src/features/notifications/hooks/useNotificationsScreen.ts,
 *   src/components/notifications/
 */

import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { FontFamily } from '@constants/Typography';
import { NotificationHeader } from '@components/notifications/NotificationHeader';
import { NotificationTabBar } from '@components/notifications/NotificationTabBar';
import { NotificationCard } from '@components/notifications/NotificationCard';
import { ReminderCard } from '@components/notifications/ReminderCard';
import { NotificationEmptyState } from '@components/notifications/NotificationEmptyState';
import { ReminderPermissionBanner } from '@components/notifications/ReminderPermissionBanner';
import { ReminderFAB } from '@components/notifications/ReminderFAB';
import { AddReminderSheet } from '@components/notifications/AddReminderSheet';
import { useNotificationsScreen } from '@features/notifications/hooks/useNotificationsScreen';
import type { AppNotification, NotificationReminder } from '@store/notificationStore';

export default function NotificationsScreen() {
  const { colors, isDark } = useTheme();
  const screen = useNotificationsScreen();

  const bg = isDark ? colors.background.primary : colors.background.tertiary;

  const renderNotificationItem = useCallback(
    ({ item, index }: { item: AppNotification; index: number }) => (
      <NotificationCard
        notification={item}
        index={index}
        onPress={() => screen.handlers.markRead(item.id)}
        onDelete={() => screen.handlers.delete(item.id)}
      />
    ),
    [screen.handlers]
  );

  const renderReminderItem = useCallback(
    ({ item, index }: { item: NotificationReminder; index: number }) => (
      <ReminderCard
        reminder={item}
        index={index}
        onToggle={() => screen.handlers.toggleReminder(item.id)}
        onDelete={() => screen.handlers.deleteReminder(item.id)}
      />
    ),
    [screen.handlers]
  );

  const keyExtractor = useCallback((item: { id: string }) => item.id, []);

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: bg }]} edges={['top']}>
      {/* ── Header ── */}
      <NotificationHeader
        unreadCount={screen.unreadCount}
        activeTab={screen.activeTab}
        hasNotifications={screen.notifications.length > 0}
        onBack={() => router.back()}
        onMarkAllRead={screen.handlers.markAllRead}
        onOpenSettings={() => router.push('/profile')}
      />

      {/* ── Sliding Tab Bar ── */}
      <NotificationTabBar
        activeTab={screen.activeTab}
        onTabChange={screen.setActiveTab}
        unreadCount={screen.unreadCount}
      />

      {screen.activeTab === 'inbox' ? (
        <FlatList
          data={screen.notifications}
          renderItem={renderNotificationItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          ListHeaderComponent={
            screen.notifications.length > 0 ? (
              <Animated.View entering={FadeInDown.springify().damping(22)} style={s.clearRow}>
                <AppText variant="caption" color={colors.text.tertiary}>
                  {screen.notifications.length} notification{screen.notifications.length !== 1 ? 's' : ''}
                </AppText>
                <Pressable onPress={screen.handlers.clearAll} hitSlop={8}>
                  <AppText variant="caption" style={{ color: colors.status.expense, fontFamily: FontFamily.bold }}>
                    Clear All
                  </AppText>
                </Pressable>
              </Animated.View>
            ) : null
          }
          ListEmptyComponent={<NotificationEmptyState type="inbox" />}
        />
      ) : (
        <FlatList
          data={screen.reminders}
          renderItem={renderReminderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          ListHeaderComponent={!screen.hasPermission ? <ReminderPermissionBanner /> : null}
          ListEmptyComponent={<NotificationEmptyState type="reminders" />}
        />
      )}

      {/* ── Add Reminder FAB ── */}
      {screen.activeTab === 'reminders' && (
        <ReminderFAB onPress={screen.openAddSheet} />
      )}

      {/* ── Add Reminder Bottom Sheet ── */}
      <AddReminderSheet
        visible={screen.addSheetVisible}
        onClose={screen.closeAddSheet}
        onSave={screen.handlers.addReminder}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 108,
  },
  clearRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
    marginTop: 4,
  },
});
