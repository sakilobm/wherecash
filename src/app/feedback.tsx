/**
 * @file feedback.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Send Feedback ("Share your thoughts") screen with 2×2 type selector,
 *   Subject & Details card, optional screenshot attachment, diagnostics toggle,
 *   Android keyboard lift support, and animated confirmation state.
 * @associatedFiles src/features/support/hooks/useFeedbackScreen.ts
 */

import React from 'react';
import {
  View, StyleSheet, ScrollView, TextInput, Pressable, Switch, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { CustomButton } from '@components/CustomButton';
import { useTheme } from '@hooks/useTheme';
import { useKeyboardHeight } from '@hooks/useKeyboardHeight';
import { SupportScreenHeader } from '@components/support/SupportScreenHeader';
import { SupportHeroBadge } from '@components/support/SupportHeroBadge';
import { FeedbackTypeGrid } from '@components/support/FeedbackTypeGrid';
import { useFeedbackScreen } from '@features/support/hooks/useFeedbackScreen';
import { Spacing, Radius, FontFamily } from '@constants/index';

export default function FeedbackScreen() {
  const { colors, isDark } = useTheme();
  const kbHeight = useKeyboardHeight();
  const { data, state, handlers } = useFeedbackScreen();
  const accent = isDark ? colors.brand.secondary : colors.brand.accent;
  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;
  const inputBg = isDark ? 'rgba(255,255,255,0.05)' : colors.surface.input;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background.primary }]} edges={['top', 'bottom']}>
      <SupportScreenHeader onBack={handlers.goBack} />

      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: Spacing['10'] + kbHeight }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {state.isSubmitted ? (
          <Animated.View entering={FadeInDown.duration(360).springify().damping(22)} style={s.doneWrap}>
            <View style={[s.doneIcon, { backgroundColor: colors.status.income + '20' }]}>
              <Ionicons name="checkmark-circle" size={52} color={colors.status.income} />
            </View>
            <AppText variant="headingMD" color={colors.text.primary} align="center" style={{ fontFamily: FontFamily.bold }}>
              Thank you for sharing!
            </AppText>
            <AppText variant="bodySM" color={colors.text.secondary} align="center" style={s.doneSub}>
              Your feedback draft is ready for {data.supportEmail}. We read every message to make WhereCash better.
            </AppText>
            <View style={s.doneActions}>
              <CustomButton label="Done" onPress={handlers.goBack} size="lg" />
              <CustomButton label="Send another note" variant="secondary" onPress={handlers.resetForm} />
            </View>
          </Animated.View>
        ) : (
          <>
            <SupportHeroBadge
              icon="chatbubble-ellipses-outline"
              title="Share your thoughts"
              subtitle="Your feedback helps us build a better WhereCash for everyone."
              accentColor={accent}
            />

            {/* ── Type Grid ── */}
            <View style={s.section}>
              <AppText variant="labelLG" color={colors.text.primary} style={s.sectionTitle}>
                Type
              </AppText>
              <FeedbackTypeGrid
                types={data.types}
                selectedType={state.selectedType}
                onSelect={handlers.selectType}
              />
            </View>

            {/* ── Tell us more ── */}
            <View style={s.section}>
              <AppText variant="labelLG" color={colors.text.primary} style={s.sectionTitle}>
                Tell us more
              </AppText>
              <View
                style={[
                  s.formCard,
                  {
                    backgroundColor: cardBg,
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
                    shadowColor: colors.black,
                  },
                ]}
              >
                <AppText variant="labelMD" color={colors.text.primary} style={s.fieldLabel}>
                  Subject
                </AppText>
                <TextInput
                  value={state.subject}
                  onChangeText={handlers.setSubject}
                  placeholder="Brief summary of your feedback"
                  placeholderTextColor={colors.text.tertiary}
                  style={[s.input, { backgroundColor: inputBg, color: colors.text.primary }]}
                  maxLength={100}
                />

                <View style={s.detailsHeader}>
                  <AppText variant="labelMD" color={colors.text.primary} style={s.fieldLabel}>
                    Details
                  </AppText>
                  <AppText variant="caption" color={colors.text.tertiary}>
                    {state.details.length}/1000
                  </AppText>
                </View>
                <TextInput
                  value={state.details}
                  onChangeText={handlers.setDetails}
                  placeholder="Share as much detail as you'd like..."
                  placeholderTextColor={colors.text.tertiary}
                  style={[s.textarea, { backgroundColor: inputBg, color: colors.text.primary }]}
                  multiline
                  textAlignVertical="top"
                  maxLength={1000}
                />
              </View>
            </View>

            {/* ── Attachment ── */}
            <View style={s.section}>
              <AppText variant="labelLG" color={colors.text.primary} style={s.sectionTitle}>
                Attachment (optional)
              </AppText>
              {state.attachment ? (
                <View style={[s.attachRow, { backgroundColor: cardBg, borderColor: accent + '55' }]}>
                  <Ionicons name="image-outline" size={20} color={accent} />
                  <AppText variant="labelMD" color={colors.text.primary} numberOfLines={1} style={s.attachName}>
                    {state.attachment.name}
                  </AppText>
                  <Pressable onPress={handlers.removeAttachment} hitSlop={8}>
                    <Ionicons name="close-circle" size={20} color={colors.text.tertiary} />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={handlers.pickAttachment}
                  style={({ pressed }) => [
                    s.attachRow,
                    {
                      backgroundColor: cardBg,
                      borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)',
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Ionicons name="image-outline" size={20} color={colors.text.secondary} />
                  <AppText variant="labelMD" color={colors.text.primary} style={s.attachName}>
                    Add screenshot or image
                  </AppText>
                  <Ionicons name="add-circle-outline" size={20} color={colors.text.tertiary} />
                </Pressable>
              )}
            </View>

            {/* ── Diagnostics Toggle ── */}
            <View style={[s.diagRow, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)' }]}>
              <View style={s.diagText}>
                <AppText variant="labelMD" color={colors.text.primary} style={{ fontFamily: FontFamily.semiBold }}>
                  Include device info
                </AppText>
                <AppText variant="caption" color={colors.text.secondary}>
                  App version & OS help us fix issues faster
                </AppText>
              </View>
              <Switch
                value={state.includeDiagnostics}
                onValueChange={handlers.toggleDiagnostics}
                trackColor={{ false: colors.glass.backgroundMid, true: accent }}
                thumbColor={colors.white}
              />
            </View>

            <CustomButton
              label="Submit"
              onPress={handlers.submit}
              disabled={!state.canSubmit}
              isLoading={state.isSubmitting}
              size="lg"
              style={s.submitBtn}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'] },
  section: { gap: Spacing['2'] + 2, marginTop: Spacing['5'] },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 15.5, lineHeight: 20, paddingHorizontal: 2 },
  formCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['4'],
    gap: Spacing['2'],
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  fieldLabel: { fontFamily: FontFamily.semiBold, fontSize: 13.5 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing['2'] },
  input: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'] + 2,
    fontFamily: FontFamily.regular,
    fontSize: 14.5,
  },
  textarea: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'] + 2,
    fontFamily: FontFamily.regular,
    fontSize: 14.5,
    minHeight: 112,
  },
  attachRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing['3'],
    borderRadius: Radius.lg, borderWidth: 1,
    paddingHorizontal: Spacing['4'], paddingVertical: Spacing['3'] + 3,
  },
  attachName: { flex: 1, fontFamily: FontFamily.medium },
  diagRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: Spacing['3'], borderRadius: Radius.lg, borderWidth: 1,
    paddingHorizontal: Spacing['4'], paddingVertical: Spacing['3'],
    marginTop: Spacing['4'],
  },
  diagText: { flex: 1, gap: 2 },
  submitBtn: { marginTop: Spacing['5'] },
  doneWrap: { alignItems: 'center', paddingTop: Spacing['14'], paddingHorizontal: Spacing['4'], gap: Spacing['3'] },
  doneIcon: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing['2'] },
  doneSub: { lineHeight: 21, maxWidth: 300 },
  doneActions: { width: '100%', gap: Spacing['3'], marginTop: Spacing['6'] },
});
