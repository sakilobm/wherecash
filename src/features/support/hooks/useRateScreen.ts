/**
 * @file useRateScreen.ts
 * @architecture Business Logic Layer — Headless Screen Hook
 * @description Manages interactive star rating selection, highlight/improvement tag chips,
 *   escalating haptics, and smart routing (4–5★ → Play Store, 1–3★ → Feedback screen).
 * @associatedFiles src/app/rate.tsx, src/features/support/data/feedbackData.ts
 */

import { useState, useCallback, useMemo } from 'react';
import { Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { toast } from '@store/toastStore';
import {
  RATING_MOODS,
  POSITIVE_RATING_TAGS,
  IMPROVE_RATING_TAGS,
  type RatingMoodMeta,
} from '../data/feedbackData';
import { getPlayStoreUrl } from '../data/supportConstants';

export interface UseRateScreenContract {
  data: {
    mood: RatingMoodMeta;
    availableTags: readonly string[];
    isPositive: boolean;
  };
  state: {
    rating: number;
    selectedTags: string[];
    hasRated: boolean;
  };
  handlers: {
    goBack: () => void;
    selectRating: (stars: number) => void;
    toggleTag: (tag: string) => void;
    submitRating: () => Promise<void>;
    dismiss: () => void;
  };
}

export function useRateScreen(): UseRateScreenContract {
  const [rating, setRating] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [hasRated, setHasRated] = useState(false);

  const isPositive = rating >= 4;
  const mood = RATING_MOODS[rating] ?? RATING_MOODS[0];

  const availableTags = useMemo(() => {
    if (rating === 0) return [];
    return isPositive ? POSITIVE_RATING_TAGS : IMPROVE_RATING_TAGS;
  }, [rating, isPositive]);

  const selectRating = useCallback((stars: number) => {
    if (stars >= 4) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (stars === 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setRating((prev) => {
      const prevPositive = prev >= 4;
      const nextPositive = stars >= 4;
      if (prev === 0 || prevPositive !== nextPositive) {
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

  const submitRating = useCallback(async () => {
    if (rating === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (rating >= 4) {
      const url = getPlayStoreUrl();
      try {
        const supported = await Linking.canOpenURL(url);
        if (supported) {
          await Linking.openURL(url);
        } else {
          toast.info('Thank you! Play Store link is unavailable in dev mode.');
        }
      } catch {
        toast.info('Thank you for your 5-star support!');
      }
      setHasRated(true);
      toast.success('Thank you for supporting WhereCash!');
      return;
    }

    // 1–3 stars: smartly route to Share your thoughts with context prefilled
    const isBug = selectedTags.includes('Found a bug');
    const tagsText = selectedTags.length > 0 ? `Areas: ${selectedTags.join(', ')}\n` : '';
    router.replace({
      pathname: '/feedback',
      params: {
        type: isBug ? 'bug' : 'general',
        subject: `Improving my ${rating}-star experience`,
        details: `${tagsText}Here's what would make WhereCash better for me:\n`,
      },
    });
  }, [rating, selectedTags]);

  return {
    data: {
      mood,
      availableTags,
      isPositive,
    },
    state: {
      rating,
      selectedTags,
      hasRated,
    },
    handlers: {
      goBack: () => {
        Haptics.selectionAsync();
        router.back();
      },
      selectRating,
      toggleTag,
      submitRating,
      dismiss: () => {
        Haptics.selectionAsync();
        router.back();
      },
    },
  };
}
