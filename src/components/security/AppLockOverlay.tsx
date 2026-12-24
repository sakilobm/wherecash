/**
 * @file AppLockOverlay.tsx
 * @architecture Presentation Layer — Global Biometric Lock Gate
 * @description Full-screen Fingerprint / Face ID lock overlay mounted at root layout.
 *   Locks on cold launch when biometric lock is enabled and re-locks after
 *   5 minutes in background when Auto-Lock is enabled.
 */

import React, { useEffect, useCallback, useRef } from 'react';
import { AppState, View, StyleSheet, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { CustomButton } from '@components/CustomButton';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { useSecurityStore } from '@features/security/store/securityStore';
import {
  AUTO_LOCK_TIMEOUT_MS,
  authenticateWithBiometrics,
} from '@features/security/services/securityService';
import { Spacing, FontFamily } from '@constants/index';

export function AppLockOverlay() {
  const { colors, isDark } = useTheme();
  const biometricEnabled = usePreferencesStore((s) => s.biometricEnabled);
  const autoLockEnabled = usePreferencesStore((s) => s.autoLockEnabled);
  const { isLocked, lock, unlock, setBackgroundedAt } = useSecurityStore();
  const promptedRef = useRef(false);

  // Lock on initial cold launch when Fingerprint lock is enabled
  useEffect(() => {
    if (biometricEnabled) {
      lock();
    }
  }, []);

  const promptUnlock = useCallback(async () => {
    const result = await authenticateWithBiometrics('Unlock WhereCash');
    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      unlock();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [unlock]);

  // Auto-prompt once when locked screen appears
  useEffect(() => {
    if (isLocked && biometricEnabled && !promptedRef.current) {
      promptedRef.current = true;
      promptUnlock();
    } else if (!isLocked) {
      promptedRef.current = false;
    }
  }, [isLocked, biometricEnabled, promptUnlock]);

  // AppState listener for 5-minute Auto-Lock
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (!usePreferencesStore.getState().biometricEnabled) return;

      if (nextState === 'background' || nextState === 'inactive') {
        if (!useSecurityStore.getState().backgroundedAt) {
          setBackgroundedAt(Date.now());
        }
      } else if (nextState === 'active') {
        const bgAt = useSecurityStore.getState().backgroundedAt;
        if (autoLockEnabled && bgAt && Date.now() - bgAt >= AUTO_LOCK_TIMEOUT_MS) {
          lock();
        }
        setBackgroundedAt(null);
      }
    });

    return () => sub.remove();
  }, [autoLockEnabled, lock, setBackgroundedAt]);

  if (!isLocked || !biometricEnabled) return null;

  const accent = isDark ? colors.brand.secondary : colors.brand.accent;

  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent>
      <SafeAreaView style={[s.root, { backgroundColor: colors.background.primary }]}>
        <View style={s.header}>
          <Pressable
            onPress={promptUnlock}
            accessibilityRole="button"
            accessibilityLabel="Tap to unlock with fingerprint"
            style={[s.iconBox, { backgroundColor: accent + (isDark ? '22' : '14') }]}
          >
            <Ionicons name="finger-print" size={44} color={accent} />
          </Pressable>
          <AppText variant="headingMD" color={colors.text.primary} align="center" style={s.title}>
            WhereCash is locked
          </AppText>
          <AppText variant="bodySM" color={colors.text.secondary} align="center" style={s.sub}>
            Verify with fingerprint or device passcode to continue
          </AppText>
        </View>

        <View style={s.btnWrap}>
          <CustomButton
            label="Unlock with Fingerprint"
            onPress={promptUnlock}
            size="lg"
            leftIcon={<Ionicons name="finger-print" size={20} color={colors.white} />}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['6'],
    gap: Spacing['8'],
  },
  header: { alignItems: 'center', gap: Spacing['2'] },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3'],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: 0,
    paddingHorizontal: Spacing['2'],
  },
  sub: { lineHeight: 20, maxWidth: 280 },
  btnWrap: { width: '100%', maxWidth: 300 },
});
