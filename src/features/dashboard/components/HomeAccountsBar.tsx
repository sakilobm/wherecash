/**
 * @file HomeAccountsBar.tsx
 * @architecture Presentation Layer — Dashboard Atomic Component
 * @description Clean, accessible collapsible Accounts selector for the Home screen.
 *   Replaces the cramped oval toggle with a crisp rounded-rectangle trigger,
 *   high-contrast accent tokens for both Light & Dark themes, and readable
 *   rounded account cards respecting Hide Balance.
 * @associatedFiles src/app/(tabs)/index.tsx, src/features/dashboard/hooks/useHomeScreen.ts
 */

import React, { useState, memo } from 'react';
import { View, ScrollView, StyleSheet, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

import { AppText } from '@components/AppText';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { Spacing, Radius, FontFamily } from '@constants/index';
import type { Account } from '@store/types';

interface HomeAccountsBarProps {
  accounts: Account[];
  symbol: string;
  totalBalance: number;
  onManagePress?: () => void;
  onNewAccountPress?: () => void;
}

export const HomeAccountsBar = memo(function HomeAccountsBar({
  accounts,
  symbol,
  totalBalance,
  onManagePress,
  onNewAccountPress,
}: HomeAccountsBarProps) {
  const { colors, isDark } = useTheme();
  const hideBalance = usePreferencesStore((s) => s.hideBalance);

  const [isExpanded, setIsExpanded] = useState(false);
  const chevronRotation = useSharedValue(0);

  const toggleExpand = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = !isExpanded;
    setIsExpanded(next);
    chevronRotation.value = withTiming(next ? 180 : 0, { duration: 220 });
  };

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const handleManage = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onManagePress) {
      onManagePress();
    } else {
      router.push('/accounts');
    }
  };

  const handleAccountPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/accounts');
  };

  const handleNewAccount = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (onNewAccountPress) {
      onNewAccountPress();
    } else {
      router.push('/accounts');
    }
  };

  // High-contrast accent in both Dark (violet) and Light (deep indigo, never neon lime on white)
  const accent = isDark ? colors.brand.secondary : colors.text.brand;
  const cardBg = isDark ? colors.background.tertiary : '#FFFFFF';
  const formatBal = (val: number) =>
    hideBalance ? `${symbol}••••` : `${symbol}${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  return (
    <View style={s.container}>
      {/* ── Header Row with Crisp Rounded Dropdown Trigger ── */}
      <View style={s.headerRow}>
        <Pressable
          onPress={toggleExpand}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          accessibilityLabel={`Accounts, ${accounts.length} accounts`}
          style={({ pressed }) => [
            s.dropdownBtn,
            {
              backgroundColor: cardBg,
              borderColor: isExpanded
                ? accent + '66'
                : isDark
                  ? 'rgba(255,255,255,0.09)'
                  : 'rgba(15,23,42,0.08)',
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[s.triggerIcon, { backgroundColor: accent + (isDark ? '22' : '14') }]}>
            <Ionicons name="wallet-outline" size={15} color={accent} />
          </View>
          <AppText style={[s.triggerLabel, { color: colors.text.primary }]}>
            Accounts
          </AppText>
          <View style={[s.countBadge, { backgroundColor: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.06)' }]}>
            <AppText style={[s.countText, { color: colors.text.secondary }]}>
              {accounts.length}
            </AppText>
          </View>
          <Animated.View style={chevronStyle}>
            <Ionicons name="chevron-down" size={15} color={colors.text.secondary} />
          </Animated.View>
        </Pressable>

        <Pressable
          onPress={handleManage}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Manage accounts"
          style={({ pressed }) => [s.manageBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <AppText style={[s.manageText, { color: accent }]}>
            Manage
          </AppText>
          <Ionicons name="chevron-forward" size={14} color={accent} />
        </Pressable>
      </View>

      {/* ── Collapsible Edge-to-Edge Account Cards ── */}
      {isExpanded && (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(140)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.scrollContent}
            style={s.scrollView}
          >
            {/* 1. All Accounts Summary Card */}
            <Pressable
              onPress={handleManage}
              style={({ pressed }) => [
                s.accountCard,
                {
                  backgroundColor: isDark ? colors.background.tertiary : '#F1F5F9',
                  borderColor: accent + '40',
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View style={[s.accIconWrap, { backgroundColor: accent + '1C' }]}>
                <Ionicons name="layers-outline" size={16} color={accent} />
              </View>
              <View style={s.cardTextWrap}>
                <AppText style={[s.cardLabel, { color: colors.text.secondary }]}>All Accounts</AppText>
                <AppText style={[s.cardBalance, { color: colors.text.primary }]}>
                  {formatBal(totalBalance)}
                </AppText>
              </View>
            </Pressable>

            {/* 2. Individual Account Cards */}
            {accounts.map((acc) => {
              const accColor = acc.color || accent;
              const isPrimary = !!acc.isDefault;
              return (
                <Pressable
                  key={acc.id}
                  onPress={handleAccountPress}
                  accessibilityRole="button"
                  accessibilityLabel={`${acc.name}${isPrimary ? ', primary account' : ''}, ${formatBal(acc.balance)}`}
                  style={({ pressed }) => [
                    s.accountCard,
                    {
                      backgroundColor: cardBg,
                      borderColor: isPrimary
                        ? colors.status.warning + (isDark ? '75' : '66')
                        : isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(15,23,42,0.07)',
                      borderWidth: isPrimary ? 1.5 : 1,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={s.iconContainer}>
                    <View style={[s.accIconWrap, { backgroundColor: accColor + (isDark ? '24' : '16') }]}>
                      <Ionicons
                        name={(acc.icon as any) || 'card-outline'}
                        size={16}
                        color={accColor}
                      />
                    </View>
                    {isPrimary && (
                      <View
                        style={[
                          s.primaryStarBadge,
                          {
                            backgroundColor: colors.status.warning,
                            borderColor: cardBg,
                          },
                        ]}
                      >
                        <Ionicons name="star" size={7.5} color="#FFFFFF" />
                      </View>
                    )}
                  </View>

                  <View style={s.cardTextWrap}>
                    <View style={s.nameRow}>
                      <AppText
                        style={[s.cardLabel, { color: colors.text.primary, flexShrink: 1 }]}
                        numberOfLines={1}
                      >
                        {acc.name}
                      </AppText>
                      {isPrimary && (
                        <View
                          style={[
                            s.primaryPill,
                            { backgroundColor: colors.status.warning + (isDark ? '26' : '1A') },
                          ]}
                        >
                          <AppText style={[s.primaryPillText, { color: colors.status.warning }]}>
                            Primary
                          </AppText>
                        </View>
                      )}
                    </View>
                    <AppText style={[s.cardBalance, { color: colors.text.secondary }]}>
                      {formatBal(acc.balance)}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}

            {/* 3. Quick "+ New Account" Card */}
            <Pressable
              onPress={handleNewAccount}
              style={({ pressed }) => [
                s.addCard,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.02)',
                  borderColor: accent + '55',
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Ionicons name="add-circle-outline" size={18} color={accent} />
              <AppText style={[s.addCardText, { color: accent }]}>
                New
              </AppText>
            </Pressable>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
});

const s = StyleSheet.create({
  container: {
    marginTop: Spacing['2'],
    marginBottom: Spacing['2'],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing['2'],
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 7,
    paddingRight: 12,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  triggerIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    lineHeight: 18,
  },
  countBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    lineHeight: 14,
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  manageText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  scrollView: {
    marginHorizontal: -Spacing['5'],
  },
  scrollContent: {
    paddingHorizontal: Spacing['5'],
    gap: 10,
    alignItems: 'center',
    paddingVertical: 4,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
    minHeight: 54,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6 },
      android: { elevation: 1 },
    }),
  },
  iconContainer: {
    position: 'relative',
  },
  accIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryStarBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextWrap: {
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    lineHeight: 17,
    maxWidth: 112,
  },
  primaryPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 5,
    flexShrink: 0,
  },
  primaryPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    lineHeight: 13,
  },
  cardBalance: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  addCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    minHeight: 54,
  },
  addCardText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
});
