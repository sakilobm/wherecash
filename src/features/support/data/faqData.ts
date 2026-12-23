/**
 * @file faqData.ts
 * @architecture Data Layer — Help & FAQ Content
 * @description Structured FAQ categories and WhereCash-specific articles for the
 *   searchable Help Center accordion list.
 */

import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type FaqCategory =
  | 'All'
  | 'Getting started'
  | 'Budgets'
  | 'Accounts'
  | 'Ledger'
  | 'Privacy & Data';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  icon: IoniconName;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  'All',
  'Getting started',
  'Budgets',
  'Accounts',
  'Ledger',
  'Privacy & Data',
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'add-transaction',
    category: 'Getting started',
    icon: 'add-circle-outline',
    question: 'How do I add my first transaction?',
    answer:
      'Tap the + button on the Home or Activity tab. Choose Expense, Income, or Transfer, enter the amount using the built-in keypad, pick a category and account, and save in one tap.',
  },
  {
    id: 'edit-delete-tx',
    category: 'Getting started',
    icon: 'create-outline',
    question: 'Can I edit or delete a transaction?',
    answer:
      'Yes. Open the Activity tab, tap any transaction to view or edit its details, amount, date, or account. You can also delete it directly from the edit sheet.',
  },
  {
    id: 'currency-change',
    category: 'Getting started',
    icon: 'globe-outline',
    question: 'How do I change my default currency?',
    answer:
      'Go to Profile → Currency & Region and choose your preferred currency. Every balance, chart, and budget figure across WhereCash updates immediately.',
  },
  {
    id: 'interactive-guides',
    category: 'Getting started',
    icon: 'compass-outline',
    question: 'Can I replay the app walkthroughs?',
    answer:
      'Absolutely. Go to Profile → Interactive Guides to replay the spotlight walkthrough for any screen whenever you want a quick refresher.',
  },
  {
    id: 'how-budgets-work',
    category: 'Budgets',
    icon: 'pie-chart-outline',
    question: 'How do monthly budgets work?',
    answer:
      'Open the Budget tab to set a spending limit for each category. WhereCash tracks your expenses in real time and highlights when you approach or cross your limit.',
  },
  {
    id: 'planned-bills',
    category: 'Budgets',
    icon: 'calendar-outline',
    question: 'What are Planned Bills?',
    answer:
      'Planned Bills let you schedule recurring expenses like rent, subscriptions, or EMIs. Switch to the Planned Bills tab inside Budget to track due dates and mark them paid.',
  },
  {
    id: 'budget-alerts',
    category: 'Budgets',
    icon: 'notifications-outline',
    question: 'How do I get notified about budget limits?',
    answer:
      'Open Profile → Notifications and make sure Budget Alerts is turned on. You can also customize quiet hours and minimum alert thresholds.',
  },
  {
    id: 'manage-accounts',
    category: 'Accounts',
    icon: 'wallet-outline',
    question: 'How do I add bank, cash, or card accounts?',
    answer:
      'Go to Profile → Manage Accounts (or tap the accounts shortcut on Home). You can create separate wallets for cash, savings, checking, credit cards, and track each balance individually.',
  },
  {
    id: 'transfers',
    category: 'Accounts',
    icon: 'swap-horizontal-outline',
    question: 'How do transfers between accounts work?',
    answer:
      'When adding a transaction, choose Transfer, select the source and destination accounts, and enter the amount. Both balances update without inflating your income or expense totals.',
  },
  {
    id: 'custom-categories',
    category: 'Accounts',
    icon: 'grid-outline',
    question: 'Can I create custom spending categories?',
    answer:
      'Yes. Visit Profile → Manage Categories to add new categories, assign custom icons and colors, or edit existing ones to match your lifestyle.',
  },
  {
    id: 'ledger-overview',
    category: 'Ledger',
    icon: 'people-outline',
    question: 'How do I track who owes me money?',
    answer:
      'Use the Ledger tab to log hand-to-hand exchanges and personal loans. Add a person, record money given or received, and WhereCash calculates the net balance automatically.',
  },
  {
    id: 'settle-up',
    category: 'Ledger',
    icon: 'checkmark-done-outline',
    question: 'How do I settle up a loan or split?',
    answer:
      'Open the person’s card in the Ledger tab and tap Settle Up (or record a repayment entry). You can also send a polite reminder nudge directly from the screen.',
  },
  {
    id: 'offline-usage',
    category: 'Privacy & Data',
    icon: 'cloud-offline-outline',
    question: 'Does WhereCash work offline?',
    answer:
      'Yes! All your accounts, transactions, budgets, and ledger entries are stored locally on your device so you can log money instantly even without an internet connection.',
  },
  {
    id: 'export-import',
    category: 'Privacy & Data',
    icon: 'download-outline',
    question: 'Can I export or back up my data?',
    answer:
      'Go to Profile → Backup & Sync to create a full backup, or use Export Data to share your transactions as CSV or JSON files. You can also restore anytime via Import Data.',
  },
  {
    id: 'app-lock',
    category: 'Privacy & Data',
    icon: 'finger-print-outline',
    question: 'Can I hide balances or lock the app?',
    answer:
      'Visit Profile → Security & Privacy to enable Biometrics, Auto-Lock, or Hide Balance mode so your sensitive numbers stay private in public.',
  },
  {
    id: 'data-security',
    category: 'Privacy & Data',
    icon: 'shield-checkmark-outline',
    question: 'Who can see my financial data?',
    answer:
      'Only you. Your financial data stays private to your account and device. We never sell your personal information or share your spending history with third parties.',
  },
] as const;
