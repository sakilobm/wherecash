/**
 * @file about.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description About WhereCash screen with clean brand hero, version pill,
 *   2×2 open-canvas SVG feature grid, sleek Connect card, licenses sheet,
 *   and footer legal links.
 * @associatedFiles src/features/support/hooks/useAboutScreen.ts
 */

import React from 'react';
import { View, StyleSheet, ScrollView, Image, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { SupportScreenHeader } from '@components/support/SupportScreenHeader';
import { FeatureHighlightCard } from '@components/support/FeatureHighlightCard';
import { ConnectRow } from '@components/support/ConnectRow';
import { LicensesSheet } from '@components/support/LicensesSheet';
import { RateWhereCashModal } from '@components/support/RateWhereCashModal';
import { ProfileBottomSheet } from '@components/profile/ProfileBottomSheet';
import { useAboutScreen } from '@features/support/hooks/useAboutScreen';
import { Spacing, Radius, FontFamily } from '@constants/index';

const APP_ICON = require('../../assets/app-icon/Icon-512x512.png');

export default function AboutScreen() {
  const { colors, isDark } = useTheme();
  const { data, sheets, handlers } = useAboutScreen();
  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background.primary }]} edges={['top', 'bottom']}>
      <SupportScreenHeader title="About" onBack={handlers.goBack} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Brand Hero ── */}
        <Animated.View entering={FadeInDown.duration(360).springify().damping(22)} style={s.hero}>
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
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)',
                borderColor: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.06)',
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
        <Animated.View entering={FadeInDown.delay(220).duration(360)} style={s.connectSection}>
          <AppText variant="labelLG" color={colors.text.primary} style={s.sectionTitle}>
            Connect
          </AppText>
          <View
            style={[
              s.connectCard,
              {
                backgroundColor: cardBg,
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
                shadowColor: colors.black,
              },
            ]}
          >
            <ConnectRow icon="star-outline" label="Rate WhereCash" onPress={handlers.openRate} />
            <ConnectRow icon="share-outline" label="Share with friends" onPress={handlers.shareApp} />
            <ConnectRow icon="mail-outline" label="Send feedback" onPress={handlers.openFeedback} />
            <ConnectRow icon="help-circle-outline" label="Help & FAQ Center" onPress={handlers.openSupport} />
            <ConnectRow icon="code-slash-outline" label="Open source licenses" onPress={sheets.licenses.open} isLast />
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
              style={({ pressed }) => [s.footerLink, { opacity: pressed ? 0.55 : 1 }]}
            >
              <AppText variant="caption" color={colors.text.secondary} style={s.footerText}>
                {link.label}
              </AppText>
              <Ionicons name="open-outline" size={12} color={colors.text.tertiary} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <ProfileBottomSheet visible={sheets.licenses.isOpen} onClose={sheets.licenses.close} title="Open Source Licenses">
        <LicensesSheet licenses={data.licenses} />
      </ProfileBottomSheet>

      <RateWhereCashModal visible={sheets.rate.isOpen} onClose={sheets.rate.close} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'], paddingBottom: Spacing['8'] },
  hero: { alignItems: 'center', paddingTop: Spacing['2'], paddingBottom: Spacing['6'] },
  iconFrame: {
    width: 82,
    height: 82,
    borderRadius: 23,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: Spacing['3'] + 2,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.22, shadowRadius: 18 },
      android: { elevation: 8 },
    }),
  },
  iconImg: { width: '100%', height: '100%' },
  appName: { fontFamily: FontFamily.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  tagline: { fontFamily: FontFamily.regular, fontSize: 13.5, marginTop: 3, marginBottom: Spacing['3'] },
  versionPill: {
    paddingHorizontal: Spacing['3'] + 2,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  versionText: { fontFamily: FontFamily.medium, fontSize: 12 },
  grid: { gap: Spacing['3'], marginBottom: Spacing['6'] },
  gridRow: { flexDirection: 'row', gap: Spacing['3'] },
  connectSection: { gap: Spacing['2'] + 2, marginBottom: Spacing['6'] },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 16, lineHeight: 22, paddingHorizontal: 2 },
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
  },
  footerLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontFamily: FontFamily.medium, fontSize: 12.5 },
});
