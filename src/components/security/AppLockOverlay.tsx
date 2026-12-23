/**
 * @file AppLockOverlay.tsx
 * @architecture Presentation Layer — Global Security Gate
 * @description Full-screen PIN lock overlay mounted at root layout. Checks
 *   SecureStore PIN on cold launch and auto-locks after 5 minutes in background
 *   when Auto-Lock is enabled.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { AppState, View, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { PinPad } from '@components/security/PinPad';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { useSecurityStore } from '@features/security/store/securityStore';
import {
  AUTO_LOCK_TIMEOUT_MS,
  verifyAppPin,
} from '@features/security/services/securityService';
import { Spacing, FontFamily } from '@constants/index';

export function AppLockOverlay() {
  const { colors, isDark } = useTheme();
  const autoLockEnabled = usePreferencesStore((s) => s.autoLockEnabled);
  const { isLocked, hasPin, hydrate, lock, unlock, setBackgroundedAt } = useSecurityStore();

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  // Hydrate SecureStore PIN status once on launch
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // AppState listener for 5-minute Auto-Lock
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const store = useSecurityStore.getState();
      if (!store.hasPin) return;

      if (nextState === 'background' || nextState === 'inactive') {
        if (!store.backgroundedAt) {
          setBackgroundedAt(Date.now());
        }
      } else if (nextState === 'active') {
        const bgAt = store.backgroundedAt;
        if (autoLockEnabled && bgAt && Date.now() - bgAt >= AUTO_LOCK_TIMEOUT_MS) {
          lock();
        }
        setBackgroundedAt(null);
      }
    });

    return () => sub.remove();
  }, [autoLockEnabled, lock, setBackgroundedAt]);

  const handlePinChange = useCallback(
    async (next: string) => {
      setError(null);
      setPin(next);
      if (next.length === 4) {
        const valid = await verifyAppPin(next);
        if (valid) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setPin('');
          unlock();
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setError('Incorrect PIN. Try again.');
          setShakeKey((k) => k + 1);
          setTimeout(() => setPin(''), 300);

        }
      }
    },
    [unlock]
  );

  if (!isLocked || !hasPin) return null;

  const accent = isDark ? colors.brand.secondary : colors.brand.accent;

  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent>
      <SafeAreaView style={[s.root, { backgroundColor: colors.background.primary }]}>
        <View style={s.header}>
          <View style={[s.iconBox, { backgroundColor: accent + (isDark ? '22' : '14') }]}>
            <Ionicons name="lock-closed" size={30} color={accent} />
          </View>
          <AppText variant="headingMD" color={colors.text.primary} style={s.title}>
            WhereCash is locked
          </AppText>
          <AppText variant="bodySM" color={colors.text.secondary} align="center">
            Enter your 4-digit PIN to continue
          </AppText>
        </View>

        <PinPad value={pin} onChange={handlePinChange} error={error} shakeKey={shakeKey} />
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
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2'],
  },
  title: { fontFamily: FontFamily.bold, letterSpacing: -0.3 },
});
