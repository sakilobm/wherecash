/**
 * @file useAboutScreen.ts
 * @architecture Business Logic Layer — Headless Screen Hook
 * @description Manages state, sharing, external link handling, license sheet toggling,
 *   and route navigation for the About WhereCash screen.
 * @associatedFiles src/app/about.tsx, src/features/support/data/aboutData.ts
 */

import { useState, useCallback } from 'react';
import { Linking, Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { toast } from '@store/toastStore';
import {
  SUPPORT_CONFIG,
  getAppVersionMeta,
  getPlayStoreUrl,
} from '../data/supportConstants';
import { ABOUT_HIGHLIGHTS, OPEN_SOURCE_LICENSES } from '../data/aboutData';

export interface UseAboutScreenContract {
  data: {
    appName: string;
    tagline: string;
    version: string;
    buildNumber: string | number;
    highlights: typeof ABOUT_HIGHLIGHTS;
    licenses: typeof OPEN_SOURCE_LICENSES;
  };
  sheets: {
    licenses: {
      isOpen: boolean;
      open: () => void;
      close: () => void;
    };
    rate: {
      isOpen: boolean;
      open: () => void;
      close: () => void;
    };
  };
  handlers: {
    goBack: () => void;
    openRate: () => void;
    openFeedback: () => void;
    openSupport: () => void;
    shareApp: () => Promise<void>;
    openWebsite: () => Promise<void>;
    openPrivacy: () => Promise<void>;
    openTerms: () => Promise<void>;
  };
}

export function useAboutScreen(): UseAboutScreenContract {
  const [licensesOpen, setLicensesOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const { version, buildNumber } = getAppVersionMeta();

  const openExternalUrl = useCallback(async (url: string, label: string) => {
    Haptics.selectionAsync();
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        toast.info(`${label}: ${url}`);
      }
    } catch {
      toast.error(`Could not open ${label}`);
    }
  }, []);

  const shareApp = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        title: `Check out ${SUPPORT_CONFIG.appName}`,
        message: `Track expenses, budgets, and personal loans effortlessly with ${SUPPORT_CONFIG.appName}! Download it on Google Play:\n${getPlayStoreUrl()}`,
      });
    } catch {
      toast.error('Unable to open share sheet');
    }
  }, []);

  return {
    data: {
      appName: SUPPORT_CONFIG.appName,
      tagline: SUPPORT_CONFIG.tagline,
      version,
      buildNumber,
      highlights: ABOUT_HIGHLIGHTS,
      licenses: OPEN_SOURCE_LICENSES,
    },
    sheets: {
      licenses: {
        isOpen: licensesOpen,
        open: () => {
          Haptics.selectionAsync();
          setLicensesOpen(true);
        },
        close: () => setLicensesOpen(false),
      },
      rate: {
        isOpen: rateOpen,
        open: () => {
          Haptics.selectionAsync();
          setRateOpen(true);
        },
        close: () => setRateOpen(false),
      },
    },
    handlers: {
      goBack: () => {
        Haptics.selectionAsync();
        router.back();
      },
      openRate: () => {
        Haptics.selectionAsync();
        setRateOpen(true);
      },
      openFeedback: () => {
        Haptics.selectionAsync();
        router.push('/feedback');
      },
      openSupport: () => {
        Haptics.selectionAsync();
        router.push('/support');
      },
      shareApp,
      openWebsite: () => openExternalUrl(SUPPORT_CONFIG.websiteUrl, 'Website'),
      openPrivacy: () => openExternalUrl(SUPPORT_CONFIG.privacyUrl, 'Privacy Policy'),
      openTerms: () => openExternalUrl(SUPPORT_CONFIG.termsUrl, 'Terms of Service'),
    },
  };
}
