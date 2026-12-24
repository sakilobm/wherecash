import React, { memo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { triggerAppHaptic } from '@/services/hapticsService';
import { CategoryIcon } from '@components/CategoryIcon';
import { AppText } from '@components/AppText';
import { AmountText } from '@components/AmountText';
import { Spacing, Layout, Radius, FontFamily } from '@constants/index';
import { useTheme } from '@hooks/useTheme';
import { usePreferencesStore } from '@store/preferencesStore';
import { format } from 'date-fns';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAccountStore } from '@store/accountStore';
import { useFormatCurrency } from '@hooks/useFormatCurrency';
import type { TransactionListItemProps } from '../types';

export const TransactionListItem = memo(function TransactionListItem({
  transaction,
  onPress,
  onLongPress,
  balanceAfter,
}: TransactionListItemProps) {
  const { colors, isDark } = useTheme();
  const { symbol, format: formatCurrencyVal } = useFormatCurrency();
  const hideBalance = usePreferencesStore((s) => s.hideBalance);
  const detailedView = usePreferencesStore((s) => s.activityDetailedView);
  const accounts = useAccountStore((s) => s.accounts);
  const account = accounts.find((a) => a.id === transaction.accountId);
  
  let date = 'Recent';
  try {
    const parsedDate = new Date(transaction.date);
    if (!isNaN(parsedDate.getTime())) {
      date = format(parsedDate, 'h:mm a');
    }
  } catch {
    // Safe fallback
  }
  const isIncome = transaction.type === 'income';

  const isRedundant = transaction.description.trim().toLowerCase() === transaction.category.trim().toLowerCase();
  const categoryLabel = !isRedundant
    ? transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)
    : null;

  const txSource = transaction.source || 
    (transaction.id.startsWith('tx-ledger-') ? 'ledger' : 
     transaction.id.startsWith('tx-settled-') ? 'budget' : 'general');

  const badgeLabel =
    txSource === 'ledger' ? 'Ledger' :
    txSource === 'budget' ? 'Budget' :
    txSource === 'loan' ? 'Loan' :
    null;

  const badgeColor =
    txSource === 'ledger' ? '#8B5CF6' :
    txSource === 'budget' ? '#10B981' :
    txSource === 'loan' ? '#3B82F6' :
    (isIncome ? colors.status.income : colors.status.expense);

  const rightMeta = detailedView && balanceAfter !== undefined
    ? `${date} · Bal: ${hideBalance ? `${symbol}••••` : formatCurrencyVal(balanceAfter, transaction.currency)}`
    : date;

  return (
    <Pressable
      onPress={() => onPress(transaction)}
      onLongPress={() => {
        triggerAppHaptic('medium', 'button');
        onLongPress?.(transaction);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${transaction.description}, ${date}${hideBalance ? ', amount hidden' : ''}`}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: pressed
            ? (isDark ? colors.glass.background : 'rgba(0,0,0,0.03)')
            : 'transparent',
        },
      ]}
    >
      <CategoryIcon category={transaction.category} size={44} source={txSource} />

      <View style={styles.details}>
        {/* Title row — description only (clean and uncluttered) */}
        <View style={styles.titleRow}>
          <AppText
            variant="labelLG"
            color={colors.text.primary}
            numberOfLines={1}
            style={styles.descriptionText}
          >
            {transaction.description}
          </AppText>
        </View>

        {/* Meta row — Simple shows only category; Details adds account + source badge */}
        <View style={styles.metaRow}>
          {categoryLabel && (
            <AppText variant="caption" color={colors.text.secondary} style={styles.metaText}>
              {categoryLabel}
            </AppText>
          )}
          {detailedView && categoryLabel && (account || transaction.type === 'transfer') && (
            <AppText variant="caption" color={colors.text.secondary} style={styles.separatorText}>
              ·
            </AppText>
          )}
          {detailedView && (transaction.type === 'transfer' ? (
            (() => {
              const toAccount = transaction.toAccountId ? accounts.find((a) => a.id === transaction.toAccountId) : null;
              return (
                <View style={styles.transferTextRow}>
                  {account && (
                    <AppText variant="caption" style={{ color: account.color, fontFamily: FontFamily.bold, fontSize: 11 }}>
                      {account.name}
                    </AppText>
                  )}
                  <Ionicons name="arrow-forward" size={10} color={colors.text.secondary} style={{ marginHorizontal: 3 }} />
                  {toAccount && (
                    <AppText variant="caption" style={{ color: toAccount.color, fontFamily: FontFamily.bold, fontSize: 11 }}>
                      {toAccount.name}
                    </AppText>
                  )}
                </View>
              );
            })()
          ) : account ? (
            <AppText variant="caption" style={{ color: account.color, fontFamily: FontFamily.bold, fontSize: 11 }}>
              {account.name}
            </AppText>
          ) : null)}

          {detailedView && badgeLabel && (
            <>
              <AppText variant="caption" color={colors.text.secondary} style={styles.separatorText}>
                ·
              </AppText>
              <View style={[styles.sourceBadge, { backgroundColor: badgeColor + '16' }]}>
                <AppText style={[styles.sourceBadgeText, { color: badgeColor }]}>
                  {badgeLabel}
                </AppText>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Right column — amount + time & optional balance */}
      <View style={styles.right}>
        {txSource === 'budget' || txSource === 'ledger' ? (
          <AppText variant="labelLG" color={colors.text.primary} style={styles.amountText}>
            {hideBalance
              ? `${symbol}••••`
              : `${symbol}${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </AppText>
        ) : (
          <AmountText
            amount={transaction.amount}
            currency={transaction.currency}
            type={transaction.type === 'income' ? 'income' : 'balance'}
            variant="labelLG"
            showSign={transaction.type === 'income'}
          />
        )}
        <AppText variant="caption" color={colors.text.secondary} style={styles.rightMetaText}>
          {rightMeta}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'],
    paddingVertical: Spacing['3'],
    paddingHorizontal: Spacing['4'],
    borderRadius: Radius.lg,
    minHeight: Layout.transactionRowHeight,
  },
  details: { flex: 1, gap: 2 },

  /* Title row with description */
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  descriptionText: {
    fontWeight: '600',
    flexShrink: 1,
  },
  sourceBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  sourceBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  /* Meta row */
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  separatorText: {
    fontSize: 11,
    opacity: 0.5,
  },
  transferTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  /* Right column */
  right: { alignItems: 'flex-end', justifyContent: 'center', gap: 3 },
  amountText: {
    fontWeight: '600',
  },
  rightMetaText: {
    fontSize: 10.5,
    fontWeight: '500',
  },
});
