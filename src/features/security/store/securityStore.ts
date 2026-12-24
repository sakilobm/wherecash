/**
 * @file securityStore.ts
 * @architecture State Layer — Ephemeral Biometric Lock State
 * @description Tracks whether the app is currently locked and when it last
 *   entered the background for 5-minute Auto-Lock.
 */

import { create } from 'zustand';

interface SecurityState {
  isLocked: boolean;
  backgroundedAt: number | null;
  lock: () => void;
  unlock: () => void;
  setBackgroundedAt: (ts: number | null) => void;
}

export const useSecurityStore = create<SecurityState>()((set) => ({
  isLocked: false,
  backgroundedAt: null,
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false, backgroundedAt: null }),
  setBackgroundedAt: (backgroundedAt) => set({ backgroundedAt }),
}));
