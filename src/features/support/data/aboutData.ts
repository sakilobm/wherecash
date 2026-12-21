/**
 * @file aboutData.ts
 * @architecture Data Layer — About Screen Content
 * @description Feature highlight grid items and open-source library attributions
 *   displayed on the About WhereCash screen.
 */

export type FeatureHighlightId = 'tracking' | 'budgets' | 'ledger' | 'privacy';

export interface FeatureHighlightItem {
  id: FeatureHighlightId;
  title: string;
  description: string;
  accentColor: string;
  secondaryColor: string;
}

export const ABOUT_HIGHLIGHTS: readonly FeatureHighlightItem[] = [
  {
    id: 'tracking',
    title: 'Smart tracking',
    description: 'Income, expenses and transfers in seconds.',
    accentColor: '#6C63FF',
    secondaryColor: '#38BDF8',
  },
  {
    id: 'budgets',
    title: 'Visual budgets',
    description: 'Monthly limits, alerts and planned bills.',
    accentColor: '#10B981',
    secondaryColor: '#06B6D4',
  },
  {
    id: 'ledger',
    title: 'Ledger & loans',
    description: 'Know clearly who owes what at a glance.',
    accentColor: '#FB923C',
    secondaryColor: '#F59E0B',
  },
  {
    id: 'privacy',
    title: 'Private & offline',
    description: 'Works offline with easy backups & export.',
    accentColor: '#A78BFA',
    secondaryColor: '#EC4899',
  },
] as const;

export interface LicenseEntry {
  name: string;
  version: string;
  license: string;
  description: string;
}

export const OPEN_SOURCE_LICENSES: readonly LicenseEntry[] = [
  {
    name: 'React Native',
    version: '0.85',
    license: 'MIT',
    description: 'Cross-platform native mobile framework by Meta.',
  },
  {
    name: 'Expo SDK',
    version: '56.0',
    license: 'MIT',
    description: 'Universal React application toolchain and modules.',
  },
  {
    name: 'Expo Router',
    version: '56.2',
    license: 'MIT',
    description: 'File-based navigation powered by React Navigation.',
  },
  {
    name: 'React Native Reanimated',
    version: '4.3',
    license: 'MIT',
    description: 'Native UI-thread animations running at 60/120fps.',
  },
  {
    name: 'React Native SVG',
    version: '15.15',
    license: 'MIT',
    description: 'Crisp vector graphics and chart rendering.',
  },
  {
    name: 'Zustand',
    version: '5.0',
    license: 'MIT',
    description: 'Lightweight, predictable client state management.',
  },
  {
    name: 'date-fns',
    version: '4.4',
    license: 'MIT',
    description: 'Modern, modular JavaScript date utility library.',
  },
  {
    name: 'Ionicons',
    version: '15.1',
    license: 'MIT',
    description: 'Open-source UI icon pack via @expo/vector-icons.',
  },
] as const;
