/**
 * @file SecuritySheet.tsx
 * @architecture Presentation Layer — UI Component
 * @description Functional Security & Privacy bottom sheet inside ProfileBottomSheet.
 *   - Hide Balance: live toggle masking amounts across Home & AmountText
 *   - Auto-Lock: live 5-minute AppState background lock when PIN is set
 *   - App PIN: real encrypted 4-digit Set / Change / Remove flow via expo-secure-store
 *   - Biometrics: clear status indicator (requires expo-local-authentication build)
 * @associatedFiles src/features/security/services/securityService.ts,
 *   src/features/security/store/securityStore.ts, src/components/security/PinPad.tsx
 */

import React, { useState, useCallback, type ComponentProps } from 'react';
import { View, StyleSheet, Switch, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { PinPad } from '@components/security/PinPad';
import { useTheme } from '@hooks/useTheme';
import { toast } from '@store/toastStore';
import { useSecurityStore } from '@features/security/store/securityStore';
import { saveAppPin, removeAppPin } from '@features/security/services/securityService';
import { Spacing, Radius, FontFamily } from '@constants/index';
import type { SecPrefs } from '@features/profile/hooks/useProfileScreen';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  prefs: SecPrefs;
  onChange: (key: keyof SecPrefs, value: boolean) => void;
}

type PinStep = 'idle' | 'enter' | 'confirm';

export function SecuritySheet({ prefs, onChange }: Props) {
  const { colors, isDark } = useTheme();
  const hasPin = useSecurityStore((s) => s.hasPin);
  const setHasPin = useSecurityStore((s) => s.setHasPin);

  const [pinStep, setPinStep] = useState<PinStep>('idle');
  const [firstPin, setFirstPin] = useState('');
  const [inputPin, setInputPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const resetPinFlow = useCallback(() => {
    setPinStep('idle');
    setFirstPin('');
    setInputPin('');
    setPinError(null);
  }, []);

  const handlePinInput = useCallback(
    async (next: string) => {
      setPinError(null);
      setInputPin(next);
      if (next.length < 4) return;

      if (pinStep === 'enter') {
        setFirstPin(next);
        setInputPin('');
        setPinStep('confirm');
        return;
      }

      if (pinStep === 'confirm') {
        if (next === firstPin) {
          const ok = await saveAppPin(next);
          if (ok) {
            setHasPin(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            toast.success(hasPin ? 'App PIN updated' : 'App PIN enabled');
          } else {
            toast.error('Could not save PIN securely');
          }
          resetPinFlow();
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setPinError("PINs don't match. Try again.");
          setShakeKey((k) => k + 1);
          setTimeout(() => setInputPin(''), 180);
        }
      }
    },
    [pinStep, firstPin, hasPin, setHasPin, resetPinFlow]
  );

  const handleRemovePin = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const ok = await removeAppPin();
    if (ok) {
      setHasPin(false);
      onChange('autoLock', false);
      toast.info('App PIN removed');
    } else {
      toast.error('Could not remove PIN');
    }
  }, [setHasPin, onChange]);

  const handleToggle = useCallback(
    (key: keyof SecPrefs, value: boolean) => {
      if (key === 'autoLock' && value && !hasPin) {
        toast.info('Set a 4-digit PIN first to enable Auto-Lock');
        setPinStep('enter');
        return;
      }
      if (key === 'biometric' && value) {
        toast.info('Biometrics require adding expo-local-authentication in a native build');
        return;
      }
      onChange(key, value);
    },
    [hasPin, onChange]
  );

  const accent = isDark ? colors.brand.secondary : colors.brand.accent;
  const iconBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)';
  const iconColor = isDark ? colors.text.primary : '#1E293B';

  if (pinStep !== 'idle') {
    return (
      <View style={s.pinFlow}>
        <AppText variant="headingSM" color={colors.text.primary} align="center" style={s.pinTitle}>
          {pinStep === 'enter' ? (hasPin ? 'Enter new PIN' : 'Create a 4-digit PIN') : 'Confirm your PIN'}
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} align="center" style={s.pinSub}>
          {pinStep === 'enter'
            ? 'Stored encrypted in your device keychain'
            : 'Re-enter the same 4 digits to confirm'}
        </AppText>
        <PinPad value={inputPin} onChange={handlePinInput} error={pinError} shakeKey={shakeKey} />
        <Pressable onPress={resetPinFlow} hitSlop={10} style={s.cancelBtn}>
          <AppText variant="labelMD" color={colors.text.secondary} style={{ fontFamily: FontFamily.medium }}>
            Cancel
          </AppText>
        </Pressable>
      </View>
    );
  }

  const rows: { key: keyof SecPrefs; label: string; sub: string; icon: IoniconName }[] = [
    {
      key: 'hideBalance',
      label: 'Hide Balance',
      sub: 'Mask amounts across Home & balances',
      icon: 'eye-off-outline',
    },
    {
      key: 'autoLock',
      label: 'Auto-Lock (5 min)',
      sub: hasPin ? 'Lock after 5 min in background' : 'Requires a 4-digit App PIN',
      icon: 'lock-closed-outline',
    },
    {
      key: 'biometric',
      label: 'Fingerprint / Face ID',
      sub: 'Requires expo-local-authentication',
      icon: 'finger-print-outline',
    },
  ];

  return (
    <View style={s.list}>
      {rows.map((item, idx) => (
        <View
          key={item.key}
          style={[
            s.row,
            idx < rows.length - 1 && {
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)',
            },
          ]}
        >
          <View style={[s.icon, { backgroundColor: iconBg }]}>
            <Ionicons name={item.icon} size={18} color={iconColor} />
          </View>
          <View style={s.body}>
            <AppText variant="labelLG" color={colors.text.primary} style={s.label}>
              {item.label}
            </AppText>
            <AppText variant="caption" color={colors.text.tertiary} style={s.sub}>
              {item.sub}
            </AppText>
          </View>
          <Switch
            value={item.key === 'autoLock' ? prefs.autoLock && hasPin : prefs[item.key]}
            onValueChange={(v) => handleToggle(item.key, v)}
            trackColor={{ false: colors.glass.backgroundMid, true: accent }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.glass.backgroundMid}
          />
        </View>
      ))}

      <View style={s.actions}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            setPinStep('enter');
          }}
          style={({ pressed }) => [
            s.pinBtn,
            {
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.09)',
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)',
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Ionicons name="keypad-outline" size={17} color={colors.text.primary} />
          <AppText variant="labelMD" color={colors.text.primary} style={{ fontFamily: FontFamily.semiBold }}>
            {hasPin ? 'Change 4-Digit PIN' : 'Set 4-Digit App PIN'}
          </AppText>
        </Pressable>

        {hasPin && (
          <Pressable
            onPress={handleRemovePin}
            style={({ pressed }) => [
              s.removeBtn,
              {
                borderColor: colors.status.expense + '35',
                backgroundColor: colors.status.expense + '10',
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Ionicons name="trash-outline" size={15} color={colors.status.expense} />
            <AppText variant="labelMD" color={colors.status.expense} style={{ fontFamily: FontFamily.semiBold }}>
              Remove PIN
            </AppText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  list: { paddingTop: Spacing['2'], paddingBottom: Spacing['3'] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['5'],
    paddingVertical: Spacing['3'] + 3,
    gap: Spacing['3'],
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: { flex: 1, gap: 1 },
  label: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 20 },
  sub: { fontFamily: FontFamily.regular, fontSize: 12 },
  actions: { paddingHorizontal: Spacing['5'], paddingTop: Spacing['4'], gap: Spacing['2'] + 2 },
  pinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing['2'],
    paddingVertical: Spacing['3'] + 2,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing['2'],
    paddingVertical: Spacing['3'],
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  pinFlow: { alignItems: 'center', paddingHorizontal: Spacing['5'], paddingVertical: Spacing['4'] },
  pinTitle: { fontFamily: FontFamily.bold, marginBottom: 4 },
  pinSub: { fontFamily: FontFamily.regular, marginBottom: Spacing['5'] },
  cancelBtn: { marginTop: Spacing['5'], paddingVertical: Spacing['2'], paddingHorizontal: Spacing['4'] },
});
