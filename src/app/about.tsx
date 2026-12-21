/**
 * @file about.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description About WhereCash screen. Inspired by a crisp editorial layout:
 *   centered brand hero with version pill, 2×2 SVG feature highlight grid,
 *   grouped Connect actions card, open-source licenses sheet, and footer links.
 * @associatedFiles src/features/support/hooks/useAboutScreen.ts
 */

import React from 'react';
import { View, StyleSheet, ScrollView, Image, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { SupportScreenHeader } from '@components/support/SupportScreenHeader';
import { FeatureHighlightCard } from '@components/support/FeatureHighlightCard';
import { LicensesSheet } from '@components/support/LicensesSheet';
import { ProfileBottomSheet } from '@components/profile/ProfileBottomSheet';
import { SettingRow } from '@components/profile/SettingRow';
import { useAboutScreen } from '@features/support/hooks/useAboutScreen';
import { Spacing, Radius } from '@constants/index';

const APP_ICON = require('../../assets/app-icon/Icon-512x512.png');

export default function AboutScreen() {
  const { colors, isDark } = useTheme();
  const { data, sheets, handlers } = useAboutScreen();
  const neutralIcon = isDark ? colors.text.secondary : colors.text.primary;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background.primary }]} edges={['top', 'bottom']}>
      <SupportScreenHeader title="About" onBack={handlers.goBack} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Brand Hero ── */}
        <Animated.View entering={FadeInDown.duration(380).springify().damping(22)} style={s.hero}>
          <View
            style={[
              s.iconFrame,
              {
                shadowColor: colors.brand.primary,
                borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
              },
            ]}
          >
            <Image source={APP_ICON} style={s.iconImg} resizeMode="cover" />
          </View>
          <AppText variant="headingMD" color={colors.text.primary} style={s.appName}>
            {data.appName}
          </AppText>
          <AppText variant="bodySM" color={colors.text.secondary} style={s.tagline}>
            {data.tagline}
          </AppText>
          <View
            style={[
              s.versionPill,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)',
                borderColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.07)',
              },
            ]}
          >
            <AppText variant="caption" color={colors.text.secondary} style={s.versionText}>
              Version {data.version} · Build {data.buildNumber}
            </AppText>
          </View>
        </Animated.View>

        {/* ── 2×2 Feature Highlights ── */}
        <View style={s.grid}>
          <View style={s.gridRow}>
            <FeatureHighlightCard item={data.highlights[0]} index={0} />
            <FeatureHighlightCard item={data.highlights[1]} index={1} />
          </View>
          <View style={s.gridRow}>
            <FeatureHighlightCard item={data.highlights[2]} index={2} />
            <FeatureHighlightCard item={data.highlights[3]} index={3} />
          </View>
        </View>

        {/* ── Connect Section ── */}
        <Animated.View entering={FadeInDown.delay(240).duration(380)} style={s.connectSection}>
          <AppText variant="labelLG" color={colors.text.primary} style={s.sectionTitle}>
            Connect
          </AppText>
          <View
            style={[
              s.connectCard,
              {
                backgroundColor: colors.surface.sheet,
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
              },
            ]}
          >
            <SettingRow icon="star-outline" iconColor={colors.status.warning} label="Rate WhereCash" onPress={handlers.openRate} />
            <SettingRow icon="share-outline" iconColor={isDark ? colors.brand.secondary : colors.brand.accent} label="Share with friends" onPress={handlers.shareApp} />
            <SettingRow icon="mail-outline" iconColor={colors.status.income} label="Send feedback" onPress={handlers.openFeedback} />
            <SettingRow icon="help-circle-outline" iconColor={colors.status.info} label="Help & FAQ Center" onPress={handlers.openSupport} />
            <SettingRow icon="code-slash-outline" iconColor={neutralIcon} label="Open source licenses" onPress={sheets.licenses.open} isLast />
          </View>
        </Animated.View>

        {/* ── Legal Footer Links ── */}
        <View style={s.footerLinks}>
          {[
            { label: 'Website', onPress: handlers.openWebsite },
            { label: 'Privacy Policy', onPress: handlers.openPrivacy },
            { label: 'Terms', onPress: handlers.openTerms },
          ].map((link) => (
            <Pressable
              key={link.label}
              onPress={link.onPress}
              hitSlop={8}
              style={({ pressed }) => [s.footerLink, { opacity: pressed ? 0.6 : 1 }]}
            >
              <AppText variant="caption" color={colors.text.secondary} style={s.footerText}>
                {link.label}
              </AppText>
              <Ionicons name="arrow-up-outline" size={12} color={colors.text.tertiary} style={s.extIcon} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <ProfileBottomSheet visible={sheets.licenses.isOpen} onClose={sheets.licenses.close} title="Open Source Licenses">
        <LicensesSheet licenses={data.licenses} />
      </ProfileBottomSheet>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'], paddingBottom: Spacing['8'], gap: Spacing['5'] },
  hero: { alignItems: 'center', paddingTop: Spacing['2'], paddingBottom: Spacing['1'] },
  iconFrame: {
    width: 84,
    height: 84,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: Spacing['3'],
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 18 },
      android: { elevation: 8 },
    }),
  },
  iconImg: { width: '100%', height: '100%' },
  appName: { fontWeight: '800', letterSpacing: -0.5 },
  tagline: { marginTop: 4, marginBottom: Spacing['3'] },
  versionPill: {
    paddingHorizontal: Spacing['3'] + 2,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  versionText: { fontSize: 12, fontWeight: '600' },
  grid: { gap: Spacing['3'] },
  gridRow: { flexDirection: 'row', gap: Spacing['3'] },
  connectSection: { gap: Spacing['2'] + 2 },
  sectionTitle: { fontWeight: '700', fontSize: 16, paddingHorizontal: 2 },
  connectCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 12 },
      android: { elevation: 2 },
    }),
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing['5'],
    paddingTop: Spacing['1'],
  },
  footerLink: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  footerText: { fontSize: 12.5, fontWeight: '600' },
  extIcon: { transform: [{ rotate: '45deg' }] },
});
