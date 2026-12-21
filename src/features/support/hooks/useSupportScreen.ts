/**
 * @file useSupportScreen.ts
 * @architecture Business Logic Layer — Headless Screen Hook
 * @description Manages live FAQ search, category chip filtering, accordion expand state,
 *   and support email / bug report navigation for the Help & FAQ Center screen.
 * @associatedFiles src/app/support.tsx, src/features/support/data/faqData.ts
 */

import { useState, useMemo, useCallback } from 'react';
import { Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { toast } from '@store/toastStore';
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategory,
  type FaqItem,
} from '../data/faqData';
import {
  SUPPORT_CONFIG,
  buildMailtoUrl,
  getDeviceDiagnosticsSummary,
} from '../data/supportConstants';

export interface UseSupportScreenContract {
  data: {
    supportEmail: string;
    categories: readonly FaqCategory[];
    filteredFaqs: FaqItem[];
    totalCount: number;
  };
  state: {
    searchQuery: string;
    selectedCategory: FaqCategory;
    expandedId: string | null;
  };
  handlers: {
    goBack: () => void;
    setSearchQuery: (query: string) => void;
    clearSearch: () => void;
    selectCategory: (category: FaqCategory) => void;
    toggleFaq: (id: string) => void;
    contactSupport: () => Promise<void>;
    reportProblem: () => void;
  };
}

export function useSupportScreen(): UseSupportScreenContract {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const selectCategory = useCallback((category: FaqCategory) => {
    Haptics.selectionAsync();
    setSelectedCategory(category);
    setExpandedId(null);
  }, []);

  const toggleFaq = useCallback((id: string) => {
    Haptics.selectionAsync();
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const contactSupport = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = buildMailtoUrl({
      subject: `[WhereCash Support] Need help`,
      body: `\n\n${getDeviceDiagnosticsSummary()}`,
    });
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        toast.info(`Email us at ${SUPPORT_CONFIG.email}`);
      }
    } catch {
      toast.info(`Email us at ${SUPPORT_CONFIG.email}`);
    }
  }, []);

  const reportProblem = useCallback(() => {
    Haptics.selectionAsync();
    router.push({ pathname: '/feedback', params: { type: 'bug' } });
  }, []);

  return {
    data: {
      supportEmail: SUPPORT_CONFIG.email,
      categories: FAQ_CATEGORIES,
      filteredFaqs,
      totalCount: filteredFaqs.length,
    },
    state: {
      searchQuery,
      selectedCategory,
      expandedId,
    },
    handlers: {
      goBack: () => {
        Haptics.selectionAsync();
        router.back();
      },
      setSearchQuery,
      clearSearch: () => {
        Haptics.selectionAsync();
        setSearchQuery('');
      },
      selectCategory,
      toggleFaq,
      contactSupport,
      reportProblem,
    },
  };
}
