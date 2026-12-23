/**
 * @file RateWhereCashModal.tsx
 * @architecture Presentation Layer — Atomic UI Modal
 * @description Sleek bottom-sheet/pop-up modal for rating WhereCash.
 *   Features reactive mood badge, spring-bounced 5-star selector, quick tags,
 *   and Play Store policy-compliant smart routing (4–5★ → Play Store,
 *   1–3★ → Send Feedback with a secondary Play Store link).
 */

import React, { memo, useState, useCallback, useMemo } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@components/AppText';
import { CustomButton } from '@components/CustomButton';
import { StarRatingControl } from '@components/support/StarRatingControl';
import { useTheme } from '@hooks/useTheme';
import { toast } from '@store/toastStore';
import { Spacing, Radius, FontFamily } from '@constants/index';
import {
  RATING_MOODS,
  POSITIVE_RATING_TAGS,
  IMPROVE_RATING_TAGS,
} from '@features/support/data/feedbackData';
import { openPlayStoreListing } from '@features/support/data/supportConstants';

interface RateWhereCashModalProps {
  visible: boolean;
  onClose: () => void;
}

export const RateWhereCashModal = memo(function RateWhereCashModal({
  visible,
  onClose,
}: RateWhereCashModalProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const isPositive = rating >= 4;
  const mood = RATING_MOODS[rating] ?? RATING_MOODS[0];

  const availableTags = useMemo(() => {
    if (rating === 0) return [];
    return isPositive ? POSITIVE_RATING_TAGS : IMPROVE_RATING_TAGS;
  }, [rating, isPositive]);

  const handleClose = useCallback(() => {
    onClose();
    // Reset cleanly after dismiss so reopening starts fresh
    setTimeout(() => {
      setRating(0);
      setSelectedTags([]);
    }, 200);
  }, [onClose]);

  const selectRating = useCallback((stars: number) => {
    if (stars >= 4) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (stars === 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setRating((prev) => {
      if (prev === 0 || (prev >= 4) !== (stars >= 4)) {
        setSelectedTags([]);
      }
      return stars;
    });
  }, []);

  const toggleTag = useCallback((tag: string) => {
    Haptics.selectionAsync();
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const openPlayStore = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handleClose();
    try {
      await openPlayStoreListing();
      toast.success('Thank you for supporting WhereCash!');
    } catch {
      toast.info('Could not open Play Store right now.');
    }
  }, [handleClose]);

  const handlePrimary = useCallback(async () => {
    if (rating === 0) return;
    if (rating >= 4) {
      await openPlayStore();
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const isBug = selectedTags.includes('Found a bug');
    const tagsText = selectedTags.length > 0 ? `Areas: ${selectedTags.join(', ')}\n` : '';
    handleClose();
    router.push({
      pathname: '/feedback',
      params: {
        type: isBug ? 'bug' : 'general',
        subject: `Improving my ${rating}-star experience`,
        details: `${tagsText}Here's what would make WhereCash better for me:\n`,
      },
    });
  }, [rating, selectedTags, openPlayStore, handleClose]);

  const sheetBg = isDark ? colors.background.tertiary : '#FFFFFF';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <Pressable
        style={[s.backdrop, { backgroundColor: colors.overlay.heavy }]}
        onPress={handleClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            s.sheet,
            {
              backgroundColor: sheetBg,
              borderColor: isDark
                ? 'rgba(255,255,255,0.10)'
                : 'rgba(15,23,42,0.06)',
              paddingBottom: Math.max(insets.bottom, Spacing['4']) + Spacing['2'],
            },
          ]}
        >
          {/* Close button */}
          <Pressable
            onPress={handleClose}
            hitSlop={10}
            style={[
              s.closeBtn,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.07)'
                  : 'rgba(15,23,42,0.05)',
              },
            ]}
          >
            <Ionicons name="close" size={18} color={colors.text.secondary} />
          </Pressable>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.content}
          >
            {/* Mood badge */}
            <View
              style={[
                s.moodOuter,
                { backgroundColor: mood.color + (isDark ? '14' : '0E') },
              ]}
            >
              <Animated.View
                key={rating}
                entering={ZoomIn.duration(220).springify().damping(14)}
                style={[
                  s.moodBadge,
                  {
                    backgroundColor: mood.color + (isDark ? '28' : '1A'),
                    borderColor: mood.color + '44',
                  },
                ]}
              >
                <Ionicons name={mood.icon} size={36} color={mood.color} />
              </Animated.View>
            </View>

            <AppText
              variant="headingMD"
              color={colors.text.primary}
              align="center"
              style={s.title}
            >
              {mood.title}
            </AppText>
            <AppText
              variant="bodySM"
              color={colors.text.secondary}
              align="center"
              style={s.subtitle}
            >
              {mood.subtitle}
            </AppText>

            <View style={s.starsWrap}>
              <StarRatingControl rating={rating} onSelect={selectRating} />
            </View>

            {rating > 0 && (
              <View
                style={[
                  s.ratingPill,
                  { backgroundColor: mood.color + (isDark ? '22' : '14') },
                ]}
              >
                <AppText
                  variant="caption"
                  style={{
                    color: mood.color,
                    fontFamily: FontFamily.semiBold,
                    fontSize: 12,
                  }}
                >
                  {rating} of 5 stars
                </AppText>
              </View>
            )}

            {/* Quick context tags */}
            {availableTags.length > 0 && (
              <Animated.View entering={FadeInDown.duration(240)} style={s.tagsSection}>
                <AppText
                  variant="caption"
                  color={colors.text.secondary}
                  align="center"
                  style={s.tagsTitle}
                >
                  {isPositive ? 'What do you love most?' : 'What can we improve?'}
                </AppText>
                <View style={s.tagsWrap}>
                  {availableTags.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <Pressable
                        key={tag}
                        onPress={() => toggleTag(tag)}
                        style={[
                          s.tagChip,
                          {
                            backgroundColor: active
                              ? mood.color + (isDark ? '28' : '16')
                              : isDark
                                ? 'rgba(255,255,255,0.05)'
                                : 'rgba(15,23,42,0.04)',
                            borderColor: active
                              ? mood.color
                              : isDark
                                ? 'rgba(255,255,255,0.08)'
                                : 'rgba(15,23,42,0.08)',
                          },
                        ]}
                      >
                        <AppText
                          variant="caption"
                          style={{
                            color: active ? mood.color : colors.text.secondary,
                            fontFamily: active
                              ? FontFamily.semiBold
                              : FontFamily.medium,
                            fontSize: 12.5,
                          }}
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
                label={mood.ctaLabel}
                onPress={handlePrimary}
                disabled={rating === 0}
                size="lg"
                leftIcon={
                  rating >= 4 ? (
                    <Ionicons name="star" size={17} color={colors.white} />
                  ) : undefined
                }
              />
              {rating >= 1 && rating <= 3 && (
                <CustomButton
                  label="Or rate on Play Store"
                  variant="secondary"
                  onPress={openPlayStore}
                />
              )}
              <CustomButton
                label="Maybe later"
                variant="ghost"
                onPress={handleClose}
              />
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
});

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing['5'],
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '88%',
    borderRadius: 28,
    borderWidth: 1,
    paddingTop: Spacing['6'],
    paddingHorizontal: Spacing['5'],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.28,
        shadowRadius: 28,
      },
      android: { elevation: 14 },
    }),
  },
  closeBtn: {
    position: 'absolute',
    top: Spacing['4'],
    right: Spacing['4'],
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  content: {
    alignItems: 'center',
    paddingTop: Spacing['2'],
  },
  moodOuter: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['4'],
  },
  moodBadge: {
    width: 72,
    height: 72,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    lineHeight: 19,
    maxWidth: 270,
  },
  starsWrap: {
    marginTop: Spacing['5'],
  },
  ratingPill: {
    marginTop: Spacing['2'] + 2,
    paddingHorizontal: Spacing['3'] + 2,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  tagsSection: {
    width: '100%',
    marginTop: Spacing['5'],
    gap: Spacing['2'] + 2,
  },
  tagsTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 12.5,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing['2'],
  },
  tagChip: {
    paddingHorizontal: Spacing['3'] + 2,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  actions: {
    width: '100%',
    gap: Spacing['2'],
    marginTop: Spacing['5'],
  },
});
