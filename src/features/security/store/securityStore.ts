/**
 * @file securityStore.ts
 * @architecture State Layer — Ephemeral App Lock State
 * @description Tracks whether the app is currently locked, whether a PIN is
 *   configured in SecureStore, and when the app last entered the background.
 */

import { create } from 'zustand';
import { hasAppPin } from '../services/securityService';

interface SecurityState {
  hasPin: boolean;
  isLocked: boolean;
  isInitialized: boolean;
  backgroundedAt: number | null;
  hydrate: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
  setHasPin: (hasPin: boolean) => void;
  setBackgroundedAt: (ts: number | null) => void;
}

export const useSecurityStore = create<SecurityState>()((set) => ({
  hasPin: false,
  isLocked: false,
  isInitialized: false,
  backgroundedAt: null,

  hydrate: async () => {
    const configured = await hasAppPin();
    set({
      hasPin: configured,
      isLocked: configured,
      isInitialized: true,
    });
  },

  lock: () => set((s) => (s.hasPin ? { isLocked: true } : s)),
  unlock: () => set({ isLocked: false, backgroundedAt: null }),
  setHasPin: (hasPin) => set({ hasPin, isLocked: hasPin ? false : false }),
  setBackgroundedAt: (backgroundedAt) => set({ backgroundedAt }),
}));
