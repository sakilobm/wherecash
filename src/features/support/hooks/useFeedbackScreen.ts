/**
 * @file useFeedbackScreen.ts
 * @architecture Business Logic Layer — Headless Screen Hook
 * @description Manages feedback category selection, form inputs, optional screenshot/image
 *   attachment picker, diagnostics toggle, validation, and email submission flow.
 * @associatedFiles src/app/feedback.tsx, src/features/support/data/feedbackData.ts
 */

import { useState, useCallback, useEffect } from 'react';
import { Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as DocumentPicker from 'expo-document-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from '@store/toastStore';
import {
  FEEDBACK_TYPES,
  type FeedbackTypeId,
} from '../data/feedbackData';
import {
  SUPPORT_CONFIG,
  buildMailtoUrl,
  getDeviceDiagnosticsSummary,
} from '../data/supportConstants';

export interface FeedbackAttachment {
  name: string;
  uri: string;
}

const VALID_TYPES: readonly FeedbackTypeId[] = [
  'general',
  'feature',
  'bug',
  'appreciation',
];

export interface UseFeedbackScreenContract {
  data: {
    types: typeof FEEDBACK_TYPES;
    supportEmail: string;
  };
  state: {
    selectedType: FeedbackTypeId;
    subject: string;
    details: string;
    attachment: FeedbackAttachment | null;
    includeDiagnostics: boolean;
    isSubmitting: boolean;
    isSubmitted: boolean;
    canSubmit: boolean;
  };
  handlers: {
    goBack: () => void;
    selectType: (type: FeedbackTypeId) => void;
    setSubject: (text: string) => void;
    setDetails: (text: string) => void;
    pickAttachment: () => Promise<void>;
    removeAttachment: () => void;
    toggleDiagnostics: () => void;
    submit: () => Promise<void>;
    resetForm: () => void;
  };
}

export function useFeedbackScreen(): UseFeedbackScreenContract {
  const params = useLocalSearchParams<{
    type?: string;
    subject?: string;
    details?: string;
  }>();

  const initialType = VALID_TYPES.includes(params.type as FeedbackTypeId)
    ? (params.type as FeedbackTypeId)
    : 'general';

  const [selectedType, setSelectedType] = useState<FeedbackTypeId>(initialType);
  const [subject, setSubject] = useState(params.subject ?? '');
  const [details, setDetails] = useState(params.details ?? '');
  const [attachment, setAttachment] = useState<FeedbackAttachment | null>(null);
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (params.type && VALID_TYPES.includes(params.type as FeedbackTypeId)) {
      setSelectedType(params.type as FeedbackTypeId);
    }
  }, [params.type]);

  const canSubmit = subject.trim().length >= 3 && details.trim().length >= 8;

  const selectType = useCallback((type: FeedbackTypeId) => {
    Haptics.selectionAsync();
    setSelectedType(type);
  }, []);

  const pickAttachment = useCallback(async () => {
    Haptics.selectionAsync();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setAttachment({
          name: asset.name ?? 'screenshot.png',
          uri: asset.uri,
        });
        toast.success('Attachment added');
      }
    } catch {
      toast.error('Could not pick image');
    }
  }, []);

  const removeAttachment = useCallback(() => {
    Haptics.selectionAsync();
    setAttachment(null);
  }, []);

  const toggleDiagnostics = useCallback(() => {
    Haptics.selectionAsync();
    setIncludeDiagnostics((prev) => !prev);
  }, []);

  const submit = useCallback(async () => {
    if (!canSubmit || isSubmitting) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmitting(true);

    const typeMeta =
      FEEDBACK_TYPES.find((t) => t.id === selectedType) ?? FEEDBACK_TYPES[0];
    const fullSubject = `${typeMeta.subjectPrefix} ${subject.trim()}`;

    const bodyParts = [
      details.trim(),
      attachment
        ? `\n(Attachment selected: ${attachment.name} — please attach it manually in your email app if not attached automatically.)`
        : '',
      includeDiagnostics ? `\n${getDeviceDiagnosticsSummary()}` : '',
    ].filter(Boolean);

    const mailUrl = buildMailtoUrl({
      subject: fullSubject,
      body: bodyParts.join('\n'),
    });

    try {
      const supported = await Linking.canOpenURL(mailUrl);
      if (supported) {
        await Linking.openURL(mailUrl);
      } else {
        toast.info(`Draft ready — email us at ${SUPPORT_CONFIG.email}`);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsSubmitted(true);
    } catch {
      toast.info(`Please email us at ${SUPPORT_CONFIG.email}`);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [canSubmit, isSubmitting, selectedType, subject, details, attachment, includeDiagnostics]);

  const resetForm = useCallback(() => {
    Haptics.selectionAsync();
    setSubject('');
    setDetails('');
    setAttachment(null);
    setIsSubmitted(false);
  }, []);

  return {
    data: {
      types: FEEDBACK_TYPES,
      supportEmail: SUPPORT_CONFIG.email,
    },
    state: {
      selectedType,
      subject,
      details,
      attachment,
      includeDiagnostics,
      isSubmitting,
      isSubmitted,
      canSubmit,
    },
    handlers: {
      goBack: () => {
        Haptics.selectionAsync();
        router.back();
      },
      selectType,
      setSubject,
      setDetails,
      pickAttachment,
      removeAttachment,
      toggleDiagnostics,
      submit,
      resetForm,
    },
  };
}
