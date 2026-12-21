/**
 * @file LicensesSheet.tsx
 * @architecture Presentation Layer — UI Component
 * @description Clean list of open-source libraries used in WhereCash, rendered
 *   inside ProfileBottomSheet on the About screen.
 */

import React, { memo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';
import type { LicenseEntry } from '@features/support/data/aboutData';

interface LicensesSheetProps {
  licenses: readonly LicenseEntry[];
}

export const LicensesSheet = memo(function LicensesSheet({
  licenses,
}: LicensesSheetProps) {
  const { colors, isDark } = useTheme();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={s.scroll}
      contentContainerStyle={s.content}
    >
      <AppText variant="bodySM" color={colors.text.secondary} style={s.intro}>
        WhereCash is proudly built on top of open-source software. Thanks to the
        communities behind these libraries.
      </AppText>

      {licenses.map((lib, idx) => (
        <View
          key={lib.name}
          style={[
            s.row,
            idx < licenses.length - 1 && {
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(15,23,42,0.06)',
            },
          ]}
        >
          <View style={s.headerRow}>
            <AppText variant="labelMD" color={colors.text.primary} style={s.name}>
              {lib.name}{' '}
              <AppText variant="caption" color={colors.text.tertiary}>
                v{lib.version}
              </AppText>
            </AppText>
            <View
              style={[
                s.badge,
                {
                  backgroundColor: isDark
                    ? 'rgba(108,99,255,0.2)'
                    : 'rgba(108,99,255,0.1)',
                },
              ]}
            >
              <AppText
                variant="caption"
                style={{
                  color: isDark ? colors.brand.secondary : colors.brand.accent,
                  fontFamily: FontFamily.semiBold,
                  fontSize: 10.5,
                }}
              >
                {lib.license}
              </AppText>
            </View>
          </View>
          <AppText variant="caption" color={colors.text.secondary} style={s.desc}>
            {lib.description}
          </AppText>
        </View>
      ))}
      <View style={{ height: Spacing['6'] }} />
    </ScrollView>
  );
});

const s = StyleSheet.create({
  scroll: { maxHeight: 440 },
  content: { paddingHorizontal: Spacing['5'], paddingTop: Spacing['2'] },
  intro: { lineHeight: 20, marginBottom: Spacing['3'] },
  row: { paddingVertical: Spacing['3'] + 2, gap: 4 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing['2'],
  },
  name: { fontFamily: FontFamily.semiBold, flex: 1 },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  desc: { lineHeight: 18 },
});
