/**
 * @file profile.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Profile screen. Pure declarative orchestrator: reads a single contract
 *   from useProfileScreen and renders extracted components. Zero business logic,
 *   zero raw useState, zero store imports.
 * @associatedFiles src/features/profile/hooks/useProfileScreen.ts,
 *   src/components/profile/ (all components)
 */

import React from 'react';
import { View, StyleSheet, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue, useAnimatedStyle, withDelay, withTiming, withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView } from 'react-native';
import Constants from 'expo-constants';
import { useProfileScreen } from '@features/profile/hooks/useProfileScreen';
import { ProfileHero } from '@components/profile/ProfileHero';
import { SectionCard } from '@components/profile/SectionCard';
import { SettingRow } from '@components/profile/SettingRow';
import { ProfileBottomSheet } from '@components/profile/ProfileBottomSheet';
import { CurrencySheet } from '@components/profile/CurrencySheet';
import { NotifSheet } from '@components/profile/NotifSheet';
import { SecuritySheet } from '@components/profile/SecuritySheet';
import { ExportSheet } from '@components/profile/ExportSheet';
import { HapticSettingsSheet } from '@components/profile/HapticSettingsSheet';
import { BackupSyncSheet } from '@components/profile/BackupSyncSheet';
import { ImportSheet } from '@components/profile/ImportSheet';
import { InteractiveGuidesSheet } from '@components/profile/InteractiveGuidesSheet';
import { RateWhereCashModal } from '@components/support/RateWhereCashModal';
import { EditProfileModal } from '@components/profile/EditProfileModal';
import { formatBackupDate } from '@/utils/backupManager';
import { ConfirmModal } from '@components/ConfirmModal';
import { AppText } from '@components/AppText';
import { CalmAuroraBackground } from '@components/CalmAuroraBackground';
import { useTheme } from '@hooks/useTheme';
import { toast } from '@store/toastStore';
import { CURRENCY_SYMBOLS } from '@store/types';
import { Spacing, Radius, Layout, FontFamily } from '@constants/index';

function useEntrance(delay: number) {
  const opacity = useSharedValue(0);
  const ty = useSharedValue(18);
  React.useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 360 }));
    ty.value = withDelay(delay, withSpring(0, { damping: 22, stiffness: 200 }));
  }, [delay]);
  return useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: ty.value }] }));
}

export default function ProfileScreen() {
  const { colors, isDark, toggle } = useTheme();
  const screen = useProfileScreen();
  const { data, sheets, confirms, preferences, handlers } = screen;
  const footerAnim = useEntrance(260);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const buildNumber = Constants.expoConfig?.android?.versionCode ?? 1;

  const activeNotifs = [
    preferences.notifications.transactions,
    preferences.notifications.budgetAlerts,
    preferences.notifications.plannedPay,
    preferences.notifications.weeklyReport,
  ].filter(Boolean).length;

  return (
    <SafeAreaView style={[s.safeArea, { backgroundColor: colors.background.primary }]} edges={['top']}>
      <CalmAuroraBackground idPrefix="profile" showHeroGlows />
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: Layout.tabBarHeight + Spacing['8'] }]}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          avatarId={data.user?.avatarUrl ?? undefined}
          initials={data.initials}
          fullName={data.user?.fullName ?? 'Guest'}
          email={data.user?.email ?? ''}
          memberSince={data.memberSince}
          txCount={data.txCount}
          currency={data.user?.currency ?? 'USD'}
          onEditPress={handlers.editName}
          onCurrencyPress={sheets.currency.open}
        />

        <SectionCard title="Workspace" delay={60}>
          <SettingRow icon="wallet-outline" iconColor={isDark ? colors.brand.secondary : colors.brand.accent} label="Manage Accounts" subtitle="Add, edit, or delete accounts" onPress={() => router.push('/accounts')} />
          <SettingRow icon="grid-outline" iconColor={isDark ? colors.brand.secondary : colors.brand.accent} label="Manage Categories" subtitle="Customize spending categories" onPress={() => router.push('/categories')} />
          <SettingRow icon="analytics-outline" iconColor={isDark ? colors.brand.secondary : colors.brand.accent} label="Analytics & Insights" subtitle="Charts, trends & growth metrics" onPress={() => router.push('/analytics')} isLast />
        </SectionCard>

        <SectionCard title="Preferences" delay={120}>
          <SettingRow
            icon={isDark ? 'moon-outline' : 'sunny-outline'}
            iconColor={colors.status.savings}
            label={isDark ? 'Dark Mode' : 'Light Mode'}
            subtitle={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            right={
              <Switch
                value={isDark}
                onValueChange={() => { Haptics.selectionAsync(); toggle(); }}
                trackColor={{ false: colors.glass.backgroundMid, true: colors.brand.primary }}
                thumbColor={colors.white}
                ios_backgroundColor={colors.glass.backgroundMid}
              />
            }
          />
          <SettingRow icon="globe-outline" iconColor={colors.status.savings} label="Currency & Region" subtitle={`${data.user?.currency ?? 'USD'} · ${CURRENCY_SYMBOLS[data.user?.currency ?? 'USD']}`} onPress={sheets.currency.open} />
          <SettingRow icon="notifications-outline" iconColor={colors.status.savings} label="Notifications" subtitle={`${activeNotifs} of 4 enabled`} onPress={sheets.notifications.open} />
          <SettingRow icon="shield-checkmark-outline" iconColor={colors.status.savings} label="Security & Privacy" subtitle={preferences.security.biometric ? (preferences.security.autoLock ? 'Fingerprint · Auto-lock on' : 'Fingerprint lock on') : 'Fingerprint lock off'} onPress={sheets.security.open} />
          <SettingRow icon="phone-portrait-outline" iconColor={colors.status.savings} label="Vibration & Haptics" subtitle={preferences.haptics.level === 'off' ? 'Off' : `${preferences.haptics.level.charAt(0).toUpperCase() + preferences.haptics.level.slice(1)} strength`} onPress={sheets.haptics.open} isLast />
        </SectionCard>

        <SectionCard title="Data & Backup" delay={180}>
          <SettingRow
            icon="cloud-done-outline"
            iconColor={colors.status.income}
            label="Backup & Sync"
            subtitle={
              preferences.backup.lastTime
                ? `Last: ${formatBackupDate(preferences.backup.lastTime)}`
                : 'No backups yet'
            }
            onPress={sheets.backup.open}
            right={
              <View
                style={[
                  s.badge,
                  {
                    backgroundColor: preferences.backup.autoEnabled
                      ? colors.status.income + '18'
                      : colors.glass.backgroundMid,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  style={{
                    color: preferences.backup.autoEnabled
                      ? colors.status.income
                      : colors.text.tertiary,
                    fontSize: 11,
                    fontFamily: FontFamily.bold,
                  }}
                >
                  {preferences.backup.autoEnabled ? 'ON' : 'OFF'}
                </AppText>
              </View>
            }
          />
          <SettingRow icon="download-outline" iconColor={colors.status.income} label="Export Data" subtitle={`${data.txCount} transactions ready`} onPress={sheets.export.open} />
          <SettingRow icon="cloud-upload-outline" iconColor={colors.status.income} label="Import Data" subtitle="Import from CSV or JSON" onPress={sheets.import.open} />
          {__DEV__ && (
            <SettingRow icon="sparkles-outline" iconColor={colors.status.warning} label="Load Play Store Demo" subtitle="Populate mock data for screenshots" onPress={confirms.seedData.show} />
          )}
          {__DEV__ && screen.hasSnapshot && (
            <SettingRow icon="refresh-outline" iconColor={colors.status.warning} label="Undo Play Store Demo" subtitle="Restore original data state" onPress={confirms.undoData.show} />
          )}
          <SettingRow icon="trash-outline" label="Clear All Data" subtitle="Permanently erase all app data" onPress={confirms.clearData.show} destructive isLast />
        </SectionCard>

        <SectionCard title="Support & About" delay={240}>
          <SettingRow icon="help-circle-outline" iconColor={colors.status.info} label="Help & FAQ Center" subtitle="Answers and email support" onPress={() => router.push('/support')} />
          <SettingRow icon="chatbubble-ellipses-outline" iconColor={colors.status.info} label="Send Feedback" subtitle="Share ideas or report a bug" onPress={() => router.push('/feedback')} />
          <SettingRow icon="compass-outline" iconColor={colors.status.info} label="Interactive Guides" subtitle="Replay screen walkthroughs" onPress={sheets.guides.open} />
          <SettingRow icon="star-outline" iconColor={colors.status.info} label="Rate WhereCash" subtitle="Share your rating & review" onPress={confirms.rate.show} />
          <SettingRow icon="information-circle-outline" iconColor={colors.status.info} label="About" subtitle={`v${appVersion} · Build ${buildNumber}`} onPress={() => router.push('/about')} isLast />
        </SectionCard>

        <Animated.View style={footerAnim}>
          <Pressable
            onPress={confirms.signOut.show}
            style={({ pressed }) => [
              s.signOutBtn,
              {
                backgroundColor: colors.status.expense + '15',
                borderColor: colors.status.expense + '30',
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.status.expense} />
            <AppText variant="labelLG" style={{ color: colors.status.expense }}>Sign Out</AppText>
          </Pressable>
          <AppText variant="caption" color={colors.text.tertiary} align="center" style={{ marginTop: Spacing['3'] }}>
            WhereCash v{appVersion} · Made with ♥
          </AppText>
        </Animated.View>
      </ScrollView>

      {/* ── Bottom Sheets (lazy-mounted only when open for instant tab switching) ── */}
      {sheets.currency.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.currency.close} title="Currency & Region">
          <CurrencySheet current={data.user?.currency ?? 'USD'} onSelect={handlers.selectCurrency} />
        </ProfileBottomSheet>
      )}

      {sheets.notifications.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.notifications.close} title="Notifications">
          <NotifSheet prefs={preferences.notifications} onChange={preferences.updateNotification} onClose={sheets.notifications.close} />
        </ProfileBottomSheet>
      )}

      {sheets.security.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.security.close} title="Security & Privacy">
          <SecuritySheet prefs={preferences.security} onChange={preferences.updateSecurity} />
        </ProfileBottomSheet>
      )}

      {sheets.haptics.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.haptics.close} title="Vibration & Haptics">
          <HapticSettingsSheet />
        </ProfileBottomSheet>
      )}

      {sheets.export.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.export.close} title="Export Data">
          <ExportSheet onExport={handlers.exportData} />
        </ProfileBottomSheet>
      )}

      {sheets.backup.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.backup.close} title="Backup & Sync">
          <BackupSyncSheet onClose={sheets.backup.close} />
        </ProfileBottomSheet>
      )}

      {sheets.import.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.import.close} title="Import Data">
          <ImportSheet onClose={sheets.import.close} />
        </ProfileBottomSheet>
      )}

      {sheets.guides.isOpen && (
        <ProfileBottomSheet visible onClose={sheets.guides.close} title="Interactive Guides">
          <InteractiveGuidesSheet onClose={sheets.guides.close} />
        </ProfileBottomSheet>
      )}

      {/* ── Edit Profile Modal (Name & Avatar) ── */}
      {sheets.editProfile.isOpen && (
        <EditProfileModal
          visible
          onClose={sheets.editProfile.close}
          currentName={data.user?.fullName ?? ''}
          currentAvatarId={data.user?.avatarUrl ?? undefined}
          onSave={(name, avatarId) => {
            handlers.updateProfile(name, avatarId);
          }}
        />
      )}

      {/* ── Confirm Modals ── */}
      {confirms.signOut.isVisible && (
        <ConfirmModal
          visible
          title="Sign Out"
          message="You'll need to sign in again to access your account."
          confirmLabel="Sign Out" cancelLabel="Stay" danger icon="log-out-outline"
          onConfirm={confirms.signOut.confirm}
          onCancel={confirms.signOut.dismiss}
        />
      )}
      {confirms.clearData.isVisible && (
        <ConfirmModal
          visible
          title="Clear All Data?"
          message="This will permanently erase all transactions, accounts, budgets, ledger entries and planned payments. This cannot be undone."
          confirmLabel="Clear Everything" cancelLabel="Cancel" danger icon="trash-outline"
          onConfirm={confirms.clearData.confirm}
          onCancel={confirms.clearData.dismiss}
        />
      )}
      {confirms.seedData.isVisible && (
        <ConfirmModal
          visible
          title="Load Screenshot Demo?"
          message="This will populate your accounts, transactions, budgets, planned payments, loans, and ledger entries with professional mock data for screenshots. Ideal for Play Store preparation."
          confirmLabel="Load Demo Data" cancelLabel="Cancel" icon="sparkles-outline"
          onConfirm={confirms.seedData.confirm}
          onCancel={confirms.seedData.dismiss}
        />
      )}
      {confirms.undoData.isVisible && (
        <ConfirmModal
          visible
          title="Undo Demo Data?"
          message="This will restore all your previous logs, transactions, accounts, budgets, and settings to the exact state they were in before you clicked 'Load Play Store Demo'. This cannot be undone."
          confirmLabel="Undo & Restore" cancelLabel="Cancel" danger icon="refresh-outline"
          onConfirm={confirms.undoData.confirm}
          onCancel={confirms.undoData.dismiss}
        />
      )}
      {confirms.rate.isVisible && (
        <RateWhereCashModal
          visible
          onClose={confirms.rate.dismiss}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'], paddingTop: Spacing['3'], gap: Spacing['4'] },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing['2'], paddingVertical: Spacing['4'],
    borderRadius: Radius.xl, borderWidth: 1,
  },
});
