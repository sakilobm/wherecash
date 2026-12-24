/**
 * @file SecuritySheet.tsx
 * @architecture Presentation Layer — UI Component
 * @description Clean Security & Privacy bottom sheet focused on Fingerprint / Face ID
 *   lock, 5-minute Auto-Lock, and Hide Balance.
 * @associatedFiles src/features/security/services/securityService.ts,
 *   src/components/security/AppLockOverlay.tsx
 */

import React, { useCallback, type ComponentProps } from 'react';
import { View, StyleSheet, Switch } from 'react-native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { toast } from '@store/toastStore';
import {
  checkBiometricSupport,
  authenticateWithBiometrics,
} from '@features/security/services/securityService';
import { Spacing, Radius, FontFamily } from '@constants/index';
import type { SecPrefs } from '@features/profile/hooks/useProfileScreen';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  prefs: SecPrefs;
  onChange: (key: keyof SecPrefs, value: boolean) => void;
}

export function SecuritySheet({ prefs, onChange }: Props) {
  const { colors, isDark } = useTheme();

  const handleToggle = useCallback(
    async (key: keyof SecPrefs, value: boolean) => {
      if (key === 'biometric') {
        if (value) {
          const support = await checkBiometricSupport();
          if (!support.available) {
            toast.info(support.reason ?? 'Biometrics not available on this device');
            return;
          }
          const auth = await authenticateWithBiometrics('Confirm fingerprint to enable lock');
          if (!auth.success) {
            toast.info('Fingerprint verification cancelled');
            return;
          }
          onChange('biometric', true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          toast.success('Fingerprint lock enabled');
        } else {
          onChange('biometric', false);
          onChange('autoLock', false);
          toast.info('Fingerprint lock disabled');
        }
        return;
      }

      if (key === 'autoLock' && value && !prefs.biometric) {
        toast.info('Turn on Fingerprint / Face ID first');
        return;
      }

      onChange(key, value);
    },
    [prefs.biometric, onChange]
  );

  const accent = isDark ? colors.brand.secondary : colors.brand.accent;
  const iconBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.045)';
  const iconColor = isDark ? colors.text.primary : '#1E293B';

  const rows: { key: keyof SecPrefs; label: string; sub: string; icon: IoniconName }[] = [
    {
      key: 'biometric',
      label: 'Fingerprint / Face ID',
      sub: 'Require biometric unlock on launch',
      icon: 'finger-print-outline',
    },
    {
      key: 'autoLock',
      label: 'Auto-Lock (5 min)',
      sub: prefs.biometric ? 'Lock after 5 min in background' : 'Requires Fingerprint lock',
      icon: 'lock-closed-outline',
    },
    {
      key: 'hideBalance',
      label: 'Hide Balance',
      sub: 'Mask amounts across Home & balances',
      icon: 'eye-off-outline',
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
            value={item.key === 'autoLock' ? prefs.autoLock && prefs.biometric : prefs[item.key]}
            onValueChange={(v) => handleToggle(item.key, v)}
            trackColor={{ false: colors.glass.backgroundMid, true: accent }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.glass.backgroundMid}
          />
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  list: { paddingTop: Spacing['2'], paddingBottom: Spacing['4'] },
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
});
