/**
 * @file securityService.ts
 * @architecture Data / Service Layer — Biometric App Security
 * @description Handles device biometric capability checks and native
 *   Fingerprint / Face ID authentication via expo-local-authentication.
 */

import * as LocalAuthentication from 'expo-local-authentication';

export const AUTO_LOCK_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export async function checkBiometricSupport(): Promise<{
  available: boolean;
  reason?: string;
}> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return {
        available: false,
        reason: 'This device does not support fingerprint or Face ID.',
      };
    }
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      return {
        available: false,
        reason: 'No fingerprint or Face ID is set up in device Settings.',
      };
    }
    return { available: true };
  } catch {
    return {
      available: false,
      reason: 'Biometric authentication requires a rebuilt dev/release app.',
    };
  }
}

export async function authenticateWithBiometrics(
  promptMessage = 'Unlock WhereCash'
): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use device passcode',
      disableDeviceFallback: false,
    });
    if (result.success) return { success: true };
    return { success: false, error: result.error };
  } catch {
    return {
      success: false,
      error: 'Biometric module unavailable — rebuild the app to enable.',
    };
  }
}
