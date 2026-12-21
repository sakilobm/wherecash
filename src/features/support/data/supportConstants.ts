/**
 * @file supportConstants.ts
 * @architecture Data Layer — Support & About Configuration
 * @description Centralized URLs, support contact info, and app metadata helpers
 *   shared across About, Help Center, Feedback, and Rate screens.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const SUPPORT_CONFIG = {
  email: 'b.sakilobm@gmail.com',
  websiteUrl: 'https://wherecash.app',
  privacyUrl: 'https://wherecash.app/privacy',
  termsUrl: 'https://wherecash.app/terms',
  androidPackage: Constants.expoConfig?.android?.package ?? 'com.wherecash.app',
  appName: Constants.expoConfig?.name ?? 'WhereCash',
  tagline: 'Every penny, accounted for.',
} as const;

export function getAppVersionMeta() {
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const buildNumber =
    Platform.OS === 'android'
      ? Constants.expoConfig?.android?.versionCode ?? 1
      : Constants.expoConfig?.ios?.buildNumber ?? '1';
  return { version, buildNumber };
}

export function getPlayStoreUrl(): string {
  return `https://play.google.com/store/apps/details?id=${SUPPORT_CONFIG.androidPackage}`;
}

export function buildMailtoUrl(params: {
  subject: string;
  body: string;
  to?: string;
}): string {
  const recipient = params.to ?? SUPPORT_CONFIG.email;
  const encodedSubject = encodeURIComponent(params.subject);
  const encodedBody = encodeURIComponent(params.body);
  return `mailto:${recipient}?subject=${encodedSubject}&body=${encodedBody}`;
}

export function getDeviceDiagnosticsSummary(): string {
  const { version, buildNumber } = getAppVersionMeta();
  const os = Platform.OS === 'android' ? 'Android' : 'iOS';
  return [
    '--- Device & App Info ---',
    `App: ${SUPPORT_CONFIG.appName} v${version} (Build ${buildNumber})`,
    `Platform: ${os} ${Platform.Version}`,
    `Package: ${SUPPORT_CONFIG.androidPackage}`,
  ].join('\n');
}
