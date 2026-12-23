/**
 * @file support.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Help & FAQ Center screen with live search, quick action cards,
 *   edge-to-edge category filter chips, and animated accordion FAQ articles.
 * @associatedFiles src/features/support/hooks/useSupportScreen.ts
 */

import React from 'react';
import { View, StyleSheet, ScrollView, TextInput, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { SupportScreenHeader } from '@components/support/SupportScreenHeader';
import { SupportHeroBadge } from '@components/support/SupportHeroBadge';
import { FaqAccordionCard } from '@components/support/FaqAccordionCard';
import { useSupportScreen } from '@features/support/hooks/useSupportScreen';
import { Spacing, Radius, FontFamily } from '@constants/index';

export default function SupportScreen() {
  const { colors, isDark } = useTheme();
  const { data, state, handlers } = useSupportScreen();
  const accent = isDark ? colors.brand.secondary : colors.brand.accent;
  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background.primary }]} edges={['top', 'bottom']}>
      <SupportScreenHeader onBack={handlers.goBack} />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SupportHeroBadge
          icon="help-circle-outline"
          title="Help Center"
          subtitle="Find answers, learn how WhereCash works, or reach out to our team."
          accentColor={accent}
        />

        {/* ── Search Bar ── */}
        <View
          style={[
            s.searchBox,
            {
              backgroundColor: cardBg,
              borderColor: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.07)',
              shadowColor: colors.black,
            },
          ]}
        >
          <Ionicons name="search-outline" size={19} color={colors.text.tertiary} />
          <TextInput
            value={state.searchQuery}
            onChangeText={handlers.setSearchQuery}
            placeholder="Search for help"
            placeholderTextColor={colors.text.tertiary}
            style={[s.searchInput, { color: colors.text.primary }]}
            returnKeyType="search"
          />
          {state.searchQuery.length > 0 && (
            <Pressable onPress={handlers.clearSearch} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.text.tertiary} />
            </Pressable>
          )}
        </View>

        {/* ── Quick Actions ── */}
        <View style={s.actionRow}>
          {[
            { icon: 'mail-outline' as const, title: 'Contact support', sub: 'Email our team', color: accent, onPress: handlers.contactSupport },
            { icon: 'warning-outline' as const, title: 'Report a problem', sub: 'Tell us what broke', color: colors.status.warning, onPress: handlers.reportProblem },
          ].map((action) => (
            <Pressable
              key={action.title}
              onPress={action.onPress}
              style={({ pressed }) => [
                s.actionCard,
                {
                  backgroundColor: cardBg,
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
                  shadowColor: colors.black,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <View style={[s.actionIcon, { backgroundColor: action.color + (isDark ? '22' : '14') }]}>
                <Ionicons name={action.icon} size={20} color={action.color} />
              </View>
              <AppText variant="labelLG" color={colors.text.primary} style={s.actionTitle}>
                {action.title}
              </AppText>
              <AppText variant="caption" color={colors.text.secondary} style={s.actionSub}>
                {action.sub}
              </AppText>
            </Pressable>
          ))}
        </View>

        {/* ── Edge-to-Edge Category Filter Chips ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.chipsScroll}
          contentContainerStyle={s.chipsRow}
        >
          {data.categories.map((cat) => {
            const active = state.selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => handlers.selectCategory(cat)}
                style={[
                  s.chip,
                  {
                    backgroundColor: active ? accent + (isDark ? '28' : '16') : cardBg,
                    borderColor: active ? accent + '60' : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)',
                  },
                ]}
              >
                <AppText
                  variant="labelSM"
                  style={{
                    color: active ? accent : colors.text.secondary,
                    fontFamily: active ? FontFamily.semiBold : FontFamily.medium,
                    fontSize: 13,
                  }}
                >
                  {cat}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ── FAQ Section Header ── */}
        <View style={s.faqHeader}>
          <AppText variant="labelLG" color={colors.text.primary} style={s.faqTitle}>
            Frequently asked questions
          </AppText>
          <AppText variant="caption" color={colors.text.tertiary} style={s.faqCount}>
            {data.totalCount} {data.totalCount === 1 ? 'article' : 'articles'}
          </AppText>
        </View>

        {/* ── FAQ List ── */}
        {data.filteredFaqs.length > 0 ? (
          <View style={s.faqList}>
            {data.filteredFaqs.map((item) => (
              <FaqAccordionCard
                key={item.id}
                item={item}
                isExpanded={state.expandedId === item.id}
                onToggle={handlers.toggleFaq}
              />
            ))}
          </View>
        ) : (
          <View style={[s.emptyCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)' }]}>
            <Ionicons name="search-outline" size={26} color={colors.text.tertiary} />
            <AppText variant="labelMD" color={colors.text.primary} style={{ fontFamily: FontFamily.semiBold }}>
              No matching articles
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Try a different keyword or email our support team directly.
            </AppText>
          </View>
        )}

        {/* ── Footer Contact ── */}
        <View style={s.footer}>
          <AppText variant="caption" color={colors.text.secondary} style={s.footerLabel}>
            Still need help? Email us at
          </AppText>
          <Pressable onPress={handlers.contactSupport} style={({ pressed }) => [s.emailLink, { opacity: pressed ? 0.6 : 1 }]}>
            <AppText variant="labelMD" style={{ color: accent, fontFamily: FontFamily.semiBold }}>
              {data.supportEmail}
            </AppText>
            <Ionicons name="open-outline" size={14} color={accent} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'], paddingBottom: Spacing['10'] },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'] + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing['4'],
    height: 52,
    marginTop: Spacing['4'],
    marginBottom: Spacing['4'],
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
      android: { elevation: 1 },
    }),
  },
  searchInput: { flex: 1, fontFamily: FontFamily.regular, fontSize: 15, paddingVertical: 0 },
  actionRow: { flexDirection: 'row', gap: Spacing['3'], marginBottom: Spacing['5'] },
  actionCard: {
    flex: 1,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['4'],
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3'],
  },
  actionTitle: { fontFamily: FontFamily.semiBold, fontSize: 14.5, lineHeight: 20, marginBottom: 2 },
  actionSub: { fontFamily: FontFamily.regular, fontSize: 12 },
  chipsScroll: { marginHorizontal: -Spacing['5'], marginBottom: Spacing['5'] },
  chipsRow: { paddingHorizontal: Spacing['5'], gap: Spacing['2'] },
  chip: { paddingHorizontal: Spacing['4'], paddingVertical: 9, borderRadius: Radius.full, borderWidth: 1 },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['3'],
    paddingHorizontal: 2,
  },
  faqTitle: { fontFamily: FontFamily.bold, fontSize: 16, lineHeight: 22 },
  faqCount: { fontFamily: FontFamily.medium, fontSize: 12 },
  faqList: { gap: Spacing['2'] + 2 },
  emptyCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['6'],
    alignItems: 'center',
    gap: Spacing['2'],
  },
  footer: { alignItems: 'center', gap: 5, marginTop: Spacing['7'] },
  footerLabel: { fontFamily: FontFamily.regular, fontSize: 12.5 },
  emailLink: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
