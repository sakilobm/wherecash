/**
 * @file securityService.ts
 * @architecture Data / Service Layer — Encrypted Local Security
 * @description Stores and verifies the user's 4-digit WhereCash App PIN using
 *   expo-secure-store (Android Keystore / iOS Keychain). Never stores PINs in
 *   plain AsyncStorage.
 */

import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'wherecash_app_pin_v1';
export const AUTO_LOCK_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export async function hasAppPin(): Promise<boolean> {
  try {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    return !!stored && stored.length === 4;
  } catch {
    return false;
  }
}

export async function saveAppPin(pin: string): Promise<boolean> {
  if (!/^\d{4}$/.test(pin)) return false;
  try {
    await SecureStore.setItemAsync(PIN_KEY, pin);
    return true;
  } catch {
    return false;
  }
}

export async function verifyAppPin(pin: string): Promise<boolean> {
  try {
    const stored = await SecureStore.getItemAsync(PIN_KEY);
    return stored === pin;
  } catch {
    return false;
  }
}

export async function removeAppPin(): Promise<boolean> {
  try {
    await SecureStore.deleteItemAsync(PIN_KEY);
    return true;
  } catch {
    return false;
  }
}
