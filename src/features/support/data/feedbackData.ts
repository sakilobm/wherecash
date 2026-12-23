/**
 * @file feedbackData.ts
 * @architecture Data Layer — Feedback & Rating Content
 * @description Types, selectable options, mood feedback copy, and quick-tag chips
 *   for the Send Feedback and Rate WhereCash screens.
 */

import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type FeedbackTypeId = 'general' | 'feature' | 'bug' | 'appreciation';

export interface FeedbackTypeOption {
  id: FeedbackTypeId;
  label: string;
  subtitle: string;
  icon: IoniconName;
  accentColor: string;
  subjectPrefix: string;
}

export const FEEDBACK_TYPES: readonly FeedbackTypeOption[] = [
  {
    id: 'general',
    label: 'General',
    subtitle: 'Anything on mind',
    icon: 'help-circle-outline',
    accentColor: '#6C63FF',
    subjectPrefix: '[General]',
  },
  {
    id: 'feature',
    label: 'Feature',
    subtitle: 'Suggest something',
    icon: 'star-outline',
    accentColor: '#38BDF8',
    subjectPrefix: '[Feature Request]',
  },
  {
    id: 'bug',
    label: 'Bug report',
    subtitle: "Something's broken",
    icon: 'warning-outline',
    accentColor: '#EF4444',
    subjectPrefix: '[Bug Report]',
  },
  {
    id: 'appreciation',
    label: 'Appreciation',
    subtitle: 'Tell us what you love',
    icon: 'thumbs-up-outline',
    accentColor: '#10B981',
    subjectPrefix: '[Love WhereCash]',
  },
] as const;

export interface RatingMoodMeta {
  title: string;
  subtitle: string;
  icon: IoniconName;
  color: string;
  ctaLabel: string;
}

export const RATING_MOODS: Record<number, RatingMoodMeta> = {
  0: {
    title: 'Enjoying WhereCash?',
    subtitle: 'Tap a star to let us know how your experience has been so far.',
    icon: 'sparkles-outline',
    color: '#6C63FF',
    ctaLabel: 'Select a rating',
  },
  1: {
    title: 'Oh no, we’re sorry',
    subtitle: 'Something clearly went wrong. Tell us so we can fix it fast.',
    icon: 'sad-outline',
    color: '#EF4444',
    ctaLabel: 'Share feedback with us',
  },
  2: {
    title: 'We can do better',
    subtitle: 'Your honest feedback helps us polish the rough edges.',
    icon: 'alert-circle-outline',
    color: '#FB923C',
    ctaLabel: 'Share feedback with us',
  },
  3: {
    title: 'Thanks for the honesty',
    subtitle: 'What would make WhereCash a 5-star experience for you?',
    icon: 'chatbubble-ellipses-outline',
    color: '#F59E0B',
    ctaLabel: 'Suggest an improvement',
  },
  4: {
    title: 'Glad you like it!',
    subtitle: 'A quick review on Google Play helps others discover WhereCash.',
    icon: 'happy-outline',
    color: '#10B981',
    ctaLabel: 'Rate on Play Store',
  },
  5: {
    title: 'You made our day!',
    subtitle: 'Thank you for loving WhereCash. Mind dropping a 5-star review?',
    icon: 'heart',
    color: '#6C63FF',
    ctaLabel: 'Rate 5 stars on Play Store',
  },
};

export const POSITIVE_RATING_TAGS = [
  'Clean UI',
  'Fast logging',
  'Budgets',
  'Ledger & loans',
  'Offline mode',
  'Dark theme',
] as const;

export const IMPROVE_RATING_TAGS = [
  'Hard to use',
  'Missing feature',
  'Found a bug',
  'Performance',
  'Design tweaks',
  'Sync / backup',
] as const;
