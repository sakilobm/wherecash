/**
 * @file rate.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Creative Rate WhereCash screen featuring a reactive mood hero badge,
 *   spring-animated 5-star selector, context highlight chips, and smart routing
 *   (4–5★ → Play Store, 1–3★ → Share your thoughts).
 * @associatedFiles src/features/support/hooks/useRateScreen.ts
 */

import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@components/AppText';
import { CustomButton } from '@components/CustomButton';
import { useTheme } from '@hooks/useTheme';
import { SupportScreenHeader } from '@components/support/SupportScreenHeader';
import { StarRatingControl } from '@components/support/StarRatingControl';
import { useRateScreen } from '@features/support/hooks/useRateScreen';
import { Spacing, Radius } from '@constants/index';

export default function RateScreen() {
  const { colors, isDark } = useTheme();
  const { data, state, handlers } = useRateScreen();
  const { mood } = data;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background.primary }]} edges={['top', 'bottom']}>
      <SupportScreenHeader title="Rate WhereCash" onBack={handlers.goBack} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View
          entering={FadeInDown.duration(380).springify().damping(22)}
          style={[
            s.heroCard,
            {
              backgroundColor: colors.surface.sheet,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
            },
          ]}
        >
          {/* Reactive Mood Badge */}
          <Animated.View
            key={state.rating}
            entering={FadeIn.duration(220)}
            style={[
              s.moodBadge,
              {
                backgroundColor: mood.color + (isDark ? '24' : '16'),
                borderColor: mood.color + '40',
              },
            ]}
          >
            <Ionicons name={mood.icon} size={44} color={mood.color} />
          </Animated.View>

          <AppText variant="headingMD" color={colors.text.primary} align="center" style={s.title}>
            {mood.title}
          </AppText>
          <AppText variant="bodySM" color={colors.text.secondary} align="center" style={s.subtitle}>
            {mood.subtitle}
          </AppText>

          <View style={s.starsWrap}>
            <StarRatingControl rating={state.rating} onSelect={handlers.selectRating} />
          </View>

          {state.rating > 0 && (
            <AppText variant="caption" style={{ color: mood.color, fontWeight: '700', marginTop: Spacing['2'] }}>
              {state.rating} of 5 stars
            </AppText>
          )}
        </Animated.View>

        {/* Contextual Quick Tags */}
        {data.availableTags.length > 0 && (
          <Animated.View entering={FadeInDown.duration(280)} style={s.tagsSection}>
            <AppText variant="labelMD" color={colors.text.primary} align="center" style={s.tagsTitle}>
              {data.isPositive ? 'What do you love most?' : 'What can we improve?'}
            </AppText>
            <View style={s.tagsWrap}>
              {data.availableTags.map((tag) => {
                const active = state.selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() => handlers.toggleTag(tag)}
                    style={[
                      s.tagChip,
                      {
                        backgroundColor: active ? mood.color + (isDark ? '28' : '18') : colors.surface.sheet,
                        borderColor: active ? mood.color : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
                      },
                    ]}
                  >
                    <AppText
                      variant="labelSM"
                      style={{ color: active ? mood.color : colors.text.secondary, fontWeight: active ? '700' : '500', fontSize: 13 }}
                    >
                      {tag}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        )}

        {/* Actions */}
        <View style={s.actions}>
          <CustomButton
            label={state.hasRated ? 'Done' : mood.ctaLabel}
            onPress={state.hasRated ? handlers.dismiss : handlers.submitRating}
            disabled={state.rating === 0}
            size="lg"
            leftIcon={
              state.rating >= 4 && !state.hasRated ? (
                <Ionicons name="star" size={18} color={colors.white} />
              ) : undefined
            }
          />
          {!state.hasRated && (
            <CustomButton label="Maybe later" variant="ghost" onPress={handlers.dismiss} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing['5'],
    paddingVertical: Spacing['6'],
    gap: Spacing['5'],
  },
  heroCard: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: Spacing['6'],
    paddingVertical: Spacing['8'],
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 20 },
      android: { elevation: 4 },
    }),
  },
  moodBadge: {
    width: 92,
    height: 92,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['5'],
  },
  title: { fontWeight: '800', letterSpacing: -0.4, marginBottom: Spacing['2'] },
  subtitle: { lineHeight: 21, maxWidth: 280 },
  starsWrap: { marginTop: Spacing['6'] },
  tagsSection: { gap: Spacing['3'] },
  tagsTitle: { fontWeight: '700' },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing['2'],
  },
  tagChip: {
    paddingHorizontal: Spacing['4'],
    paddingVertical: 9,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  actions: { gap: Spacing['2'], marginTop: Spacing['2'] },
});
