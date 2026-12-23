/**
 * @file analytics.tsx
 * @architecture Presentation Layer — Lean View Shell
 * @description Analytics screen view shell. Feeds metrics, trends, and charts
 *   data from `useAnalyticsScreen` into modular, atomic presentation components.
 *   Uses semantic theme tokens, explicit Poppins FontFamily weights, accessible
 *   controls, and minimum 12px readability.
 * @associatedFiles src/features/analytics/hooks/useAnalyticsScreen.ts,
 *   src/components/analytics/ (all components)
 */

import React from 'react';
import { View, ScrollView, StyleSheet, Pressable, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { AppText } from '@components/AppText';
import { ProgressBar } from '@components/ProgressBar';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Radius, FontFamily } from '@constants/index';
import { useAnalyticsScreen } from '@features/analytics/hooks/useAnalyticsScreen';
import { useTutorialStore } from '@features/tutorial/store/tutorialStore';
import { usePreferencesStore } from '@store/preferencesStore';

// Modular Atomic Components
import { SectionTitle } from '@components/analytics/SectionTitle';
import { GrowthCard } from '@components/analytics/GrowthCard';
import { CashFlowChart } from '@components/analytics/CashFlowChart';
import { TrendLineChart } from '@components/analytics/TrendLineChart';
import { MiniDonut } from '@components/analytics/MiniDonut';
import { FullscreenChart } from '@components/analytics/FullscreenChart';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const PERIODS = [
  { key: 'weekly', label: 'Week', icon: 'calendar-outline' },
  { key: 'monthly', label: 'Month', icon: 'today-outline' },
  { key: 'yearly', label: 'Year', icon: 'albums-outline' },
] as const;

export default function AnalyticsScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const analytics = useAnalyticsScreen();

  const scrollRef = React.useRef<ScrollView>(null);
  const activeTourId = useTutorialStore((s) => s.activeTourId);
  const currentStepIndex = useTutorialStore((s) => s.currentStepIndex);
  const smartInsightsEnabled = usePreferencesStore((s) => s.notifPrefs.smartInsights);

  React.useEffect(() => {
    if (activeTourId === 'analytics') {
      if (currentStepIndex === 0) {
        scrollRef.current?.scrollTo({ y: 0, animated: true });
      } else if (currentStepIndex === 1) {
        scrollRef.current?.scrollTo({ y: 150, animated: true });
      } else if (currentStepIndex === 2) {
        scrollRef.current?.scrollTo({ y: 340, animated: true });
      } else if (currentStepIndex === 3) {
        scrollRef.current?.scrollTo({ y: 740, animated: true });
      }
    }
  }, [activeTourId, currentStepIndex]);

  const cardBg = isDark ? colors.background.tertiary : colors.surface.sheet;
  const dividerColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const incomeColor = colors.status.income;
  const expenseColor = colors.status.expense;
  const savingsColor = isDark ? colors.brand.secondary : colors.brand.accent;
  const isBudgetHigh = analytics.budgetUtilization.pct > 90;
  const budgetColor = isBudgetHigh ? expenseColor : incomeColor;

  return (
    <View style={[s.root, { backgroundColor: colors.background.primary }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[s.scroll, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header bar */}
        <View style={s.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [s.backBtn, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
          </Pressable>
          <View style={s.flex1}>
            <AppText variant="headingSM" color={colors.text.primary} style={s.headerTitle}>
              Analytics
            </AppText>
            <AppText variant="caption" color={colors.text.tertiary}>{analytics.periodLabel}</AppText>
          </View>
        </View>

        {/* Period Pills Selector */}
        <View style={s.periodRow}>
          {PERIODS.map((p) => {
            const active = analytics.period === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => {
                  Haptics.selectionAsync();
                  analytics.setPeriod(p.key);
                }}
                hitSlop={6}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Show ${p.label.toLowerCase()} analytics`}
                style={[
                  s.periodPill,
                  {
                    backgroundColor: active ? colors.brand.primary : cardBg,
                    borderColor: active ? colors.brand.primary : colors.glass.border,
                  },
                ]}
              >
                <Ionicons
                  name={p.icon}
                  size={14}
                  color={active ? colors.brand.onPrimary : colors.text.secondary}
                />
                <AppText
                  style={[
                    s.periodLabel,
                    { color: active ? colors.brand.onPrimary : colors.text.secondary },
                  ]}
                >
                  {p.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Overview Summary */}
        <View style={[s.heroCard, { borderColor: colors.brand.primary + '22' }]}>
          <LinearGradient
            colors={
              isDark
                ? [colors.brand.primary + '1F', colors.brand.accent + '0F']
                : [colors.brand.primary + '14', colors.brand.accent + '0A']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={colors.gradients.purpleBlue}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.heroStripe}
          />

          <View style={s.heroTopRow}>
            <View>
              <AppText variant="caption" color={colors.text.tertiary} style={s.heroEyebrow}>
                NET WORTH
              </AppText>
              <AppText style={[s.heroAmount, { color: colors.text.primary }]}>
                {analytics.formatFull(analytics.totalBalance)}
              </AppText>
            </View>
            <View
              style={[
                s.heroNetBadge,
                { backgroundColor: (analytics.currentAgg.net >= 0 ? incomeColor : expenseColor) + '18' },
              ]}
            >
              <Ionicons
                name={analytics.currentAgg.net >= 0 ? 'trending-up' : 'trending-down'}
                size={14}
                color={analytics.currentAgg.net >= 0 ? incomeColor : expenseColor}
              />
              <AppText
                style={[
                  s.heroNetText,
                  { color: analytics.currentAgg.net >= 0 ? incomeColor : expenseColor },
                ]}
              >
                {analytics.currentAgg.net >= 0 ? '+' : ''}
                {analytics.formatAmount(analytics.currentAgg.net)}
              </AppText>
            </View>
          </View>

          {/* Quick stat breakdowns */}
          <View style={s.heroStatsRow}>
            <View style={s.heroStat}>
              <View style={[s.heroStatDot, { backgroundColor: incomeColor }]} />
              <AppText variant="caption" color={colors.text.tertiary}>Income</AppText>
              <AppText style={[s.heroStatVal, { color: incomeColor }]}>
                {analytics.formatAmount(analytics.currentAgg.income)}
              </AppText>
            </View>
            <View style={[s.heroStatDivider, { backgroundColor: dividerColor }]} />
            <View style={s.heroStat}>
              <View style={[s.heroStatDot, { backgroundColor: expenseColor }]} />
              <AppText variant="caption" color={colors.text.tertiary}>Expenses</AppText>
              <AppText style={[s.heroStatVal, { color: expenseColor }]}>
                {analytics.formatAmount(analytics.currentAgg.expense)}
              </AppText>
            </View>
            <View style={[s.heroStatDivider, { backgroundColor: dividerColor }]} />
            <View style={s.heroStat}>
              <View style={[s.heroStatDot, { backgroundColor: savingsColor }]} />
              <AppText variant="caption" color={colors.text.tertiary}>Saved</AppText>
              <AppText style={[s.heroStatVal, { color: savingsColor }]}>
                {analytics.formatAmount(analytics.currentAgg.net)}
              </AppText>
            </View>
          </View>
        </View>

        {/* Growth Metrics Row */}
        <SectionTitle title="GROWTH METRICS" />
        <View style={s.growthRow}>
          {analytics.growthMetrics.map((m) => (
            <GrowthCard key={m.label} metric={m} cardBg={cardBg} colors={colors} formatAmount={analytics.formatAmount} />
          ))}
        </View>

        {/* Cash Flow Section */}
        <SectionTitle title="CASH FLOW" />
        <View style={[s.chartCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
          <View style={s.chartHeader}>
            <View style={s.chartLegend}>
              <View style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: incomeColor }]} />
                <AppText variant="caption" color={colors.text.tertiary}>Income</AppText>
              </View>
              <View style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: expenseColor }]} />
                <AppText variant="caption" color={colors.text.tertiary}>Expense</AppText>
              </View>
            </View>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                analytics.setFullscreenChart('cashflow');
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Expand cash flow chart"
              style={[s.expandBtn, { backgroundColor: colors.glass.backgroundMid }]}
            >
              <Ionicons name="expand-outline" size={14} color={colors.text.tertiary} />
            </Pressable>
          </View>
          <CashFlowChart
            bars={analytics.cashFlowBars}
            colors={colors}
            isDark={isDark}
            formatAmount={analytics.formatAmount}
            chartHeight={140}
          />
        </View>

        {/* Savings Trend Section */}
        <SectionTitle title="SAVINGS TREND" />
        <View style={[s.chartCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
          <View style={s.chartHeader}>
            <AppText variant="caption" color={colors.text.tertiary} style={s.chartSubtitle}>
              Net savings per period
            </AppText>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                analytics.setFullscreenChart('trend');
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Expand savings trend chart"
              style={[s.expandBtn, { backgroundColor: colors.glass.backgroundMid }]}
            >
              <Ionicons name="expand-outline" size={14} color={colors.text.tertiary} />
            </Pressable>
          </View>
          <TrendLineChart
            points={analytics.savingsTrend}
            colors={colors}
            isDark={isDark}
            formatAmount={analytics.formatAmount}
            chartHeight={100}
            chartWidth={SCREEN_W - 80}
          />
        </View>

        {/* Category Expense Breakdown */}
        {analytics.categoryBreakdown.length > 0 && (
          <>
            <SectionTitle title="EXPENSE BREAKDOWN" />
            <View style={[s.chartCard, { backgroundColor: cardBg, borderColor: colors.glass.border, padding: 0 }]}>
              <View style={s.donutRow}>
                <MiniDonut slices={analytics.categoryBreakdown} size={80} />
                <View style={s.donutLegend}>
                  {analytics.categoryBreakdown.slice(0, 4).map((cat) => (
                    <View key={cat.id} style={s.catRow}>
                      <View style={[s.catDot, { backgroundColor: cat.color }]} />
                      <AppText variant="caption" color={colors.text.primary} style={s.catLegendLabel}>
                        {cat.label}
                      </AppText>
                      <AppText variant="caption" color={colors.text.tertiary}>
                        {cat.percentage.toFixed(0)}%
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>

              {/* Detail category progress list */}
              {analytics.categoryBreakdown.map((cat, i) => (
                <View
                  key={cat.id}
                  style={[
                    s.catListRow,
                    {
                      borderTopWidth: i === 0 ? 1 : 0,
                      borderTopColor: dividerColor,
                      borderBottomWidth: i < analytics.categoryBreakdown.length - 1 ? StyleSheet.hairlineWidth : 0,
                      borderBottomColor: dividerColor,
                    },
                  ]}
                >
                  <View style={[s.catIconCircle, { backgroundColor: cat.color + '18' }]}>
                    <View style={[s.catInnerDot, { backgroundColor: cat.color }]} />
                  </View>
                  <View style={s.catListBody}>
                    <View style={s.catListHeader}>
                      <AppText style={[s.catName, { color: colors.text.primary }]}>
                        {cat.label}
                      </AppText>
                      <AppText style={[s.catAmount, { color: colors.text.primary }]}>
                        {analytics.formatAmount(cat.amount)}
                      </AppText>
                    </View>
                    <ProgressBar
                      progress={cat.percentage / 100}
                      gradient={[cat.color, cat.color + '60']}
                      height={4}
                    />
                    <View style={s.catListSub}>
                      <AppText variant="caption" color={colors.text.tertiary}>
                        {cat.txCount} txn{cat.txCount !== 1 ? 's' : ''}
                      </AppText>
                      <AppText variant="caption" color={cat.color} style={s.catPct}>
                        {cat.percentage.toFixed(1)}%
                      </AppText>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Budget Health overview */}
        {analytics.budgetUtilization.totalLimit > 0 && (
          <>
            <SectionTitle title="BUDGET HEALTH" />
            <View style={[s.budgetCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
              <View style={s.budgetTop}>
                <View style={[s.budgetIcon, { backgroundColor: budgetColor + '14' }]}>
                  <Ionicons
                    name={isBudgetHigh ? 'warning' : 'shield-checkmark'}
                    size={20}
                    color={budgetColor}
                  />
                </View>
                <View style={s.flex1}>
                  <AppText style={[s.budgetTitle, { color: colors.text.primary }]}>
                    {analytics.budgetUtilization.pct.toFixed(0)}% Budget Used
                  </AppText>
                  <AppText variant="caption" color={colors.text.tertiary}>
                    {analytics.formatAmount(analytics.budgetUtilization.totalSpent)} of {analytics.formatAmount(analytics.budgetUtilization.totalLimit)}
                  </AppText>
                </View>
                <AppText style={[s.budgetPct, { color: budgetColor }]}>
                  {analytics.budgetUtilization.pct.toFixed(0)}%
                </AppText>
              </View>
              <ProgressBar
                progress={Math.min(analytics.budgetUtilization.pct / 100, 1)}
                gradient={isBudgetHigh ? colors.gradients.expense : colors.gradients.income}
                height={6}
              />
            </View>
          </>
        )}

        {/* Loans & Ledger Overviews */}
        {(analytics.loanSummary.borrowedCount + analytics.loanSummary.lentCount > 0 ||
          analytics.ledgerSummary.activeEntries > 0) && (
          <>
            <SectionTitle title="LOANS & LEDGER" />
            <View style={s.llRow}>
              {/* Loans Summary */}
              {analytics.loanSummary.borrowedCount + analytics.loanSummary.lentCount > 0 && (
                <View style={[s.llCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
                  <LinearGradient colors={colors.gradients.pinkPurple} style={s.llAccent} />
                  <View style={[s.llIconWrap, { backgroundColor: colors.chart.entertainment + '18' }]}>
                    <Ionicons name="cash-outline" size={16} color={colors.chart.entertainment} />
                  </View>
                  <AppText style={[s.llEyebrow, { color: colors.text.tertiary }]}>
                    LOANS
                  </AppText>
                  <View style={s.llStatRow}>
                    <View>
                      <AppText variant="caption" color={colors.text.tertiary}>Borrowed</AppText>
                      <AppText style={[s.llAmount, { color: expenseColor }]}>
                        {analytics.formatAmount(analytics.loanSummary.activeBorrowed)}
                      </AppText>
                    </View>
                    <View>
                      <AppText variant="caption" color={colors.text.tertiary}>Lent</AppText>
                      <AppText style={[s.llAmount, { color: incomeColor }]}>
                        {analytics.formatAmount(analytics.loanSummary.activeLent)}
                      </AppText>
                    </View>
                  </View>
                  {analytics.loanSummary.monthlyEmi > 0 && (
                    <AppText variant="caption" color={colors.text.tertiary}>
                      Monthly EMI:{' '}
                      <AppText style={[s.emiAmount, { color: colors.text.primary }]}>
                        {analytics.formatAmount(analytics.loanSummary.monthlyEmi)}
                      </AppText>
                    </AppText>
                  )}
                </View>
              )}

              {/* Ledger Summary */}
              {analytics.ledgerSummary.activeEntries > 0 && (
                <View style={[s.llCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
                  <LinearGradient colors={colors.gradients.greenTeal} style={s.llAccent} />
                  <View style={[s.llIconWrap, { backgroundColor: colors.status.info + '18' }]}>
                    <Ionicons name="people-outline" size={16} color={colors.status.info} />
                  </View>
                  <AppText style={[s.llEyebrow, { color: colors.text.tertiary }]}>
                    LEDGER
                  </AppText>
                  <View style={s.llStatRow}>
                    <View>
                      <AppText variant="caption" color={colors.text.tertiary}>Owed to me</AppText>
                      <AppText style={[s.llAmount, { color: incomeColor }]}>
                        {analytics.formatAmount(analytics.ledgerSummary.totalOwedToMe)}
                      </AppText>
                    </View>
                    <View>
                      <AppText variant="caption" color={colors.text.tertiary}>I owe</AppText>
                      <AppText style={[s.llAmount, { color: expenseColor }]}>
                        {analytics.formatAmount(analytics.ledgerSummary.totalIOwe)}
                      </AppText>
                    </View>
                  </View>
                  {analytics.ledgerSummary.overdueEntries > 0 && (
                    <View style={[s.llOverdueBadge, { backgroundColor: expenseColor + '1A' }]}>
                      <Ionicons name="alert-circle" size={12} color={expenseColor} />
                      <AppText style={[s.llOverdueText, { color: expenseColor }]}>
                        {analytics.ledgerSummary.overdueEntries} Overdue
                      </AppText>
                    </View>
                  )}
                </View>
              )}
            </View>
          </>
        )}

        {/* Smart financial insight alerts */}
        {smartInsightsEnabled && analytics.insights.length > 0 && (
          <>
            <SectionTitle title="SMART INSIGHTS" />
            <View style={s.insightsGrid}>
              {analytics.insights.map((ins) => (
                <View key={ins.id} style={[s.insightCard, { backgroundColor: cardBg, borderColor: colors.glass.border }]}>
                  <View style={[s.insightIcon, { backgroundColor: ins.color + '14' }]}>
                    <Ionicons name={ins.icon as any} size={18} color={ins.color} />
                  </View>
                  <View style={s.insightText}>
                    <AppText style={[s.insightTitle, { color: colors.text.primary }]}>
                      {ins.title}
                    </AppText>
                    <AppText variant="caption" color={colors.text.tertiary} style={s.insightBody}>
                      {ins.body}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Expanded Chart Modal: Cash Flow */}
      <FullscreenChart
        visible={analytics.fullscreenChart === 'cashflow'}
        onClose={() => analytics.setFullscreenChart(null)}
        title="Cash Flow"
      >
        <CashFlowChart
          bars={analytics.cashFlowBars}
          colors={colors}
          isDark={isDark}
          formatAmount={analytics.formatAmount}
          chartHeight={SCREEN_H * 0.55}
          isFullscreen
        />
      </FullscreenChart>

      {/* Expanded Chart Modal: Savings Trend */}
      <FullscreenChart
        visible={analytics.fullscreenChart === 'trend'}
        onClose={() => analytics.setFullscreenChart(null)}
        title="Savings Trend"
      >
        <TrendLineChart
          points={analytics.savingsTrend}
          colors={colors}
          isDark={isDark}
          formatAmount={analytics.formatAmount}
          chartHeight={SCREEN_H * 0.5}
          chartWidth={SCREEN_W - 40}
          isFullscreen
        />
      </FullscreenChart>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: { flex: 1 },
  flex1: { flex: 1 },
  scroll: { paddingHorizontal: Spacing['5'], gap: Spacing['3'] },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'],
    marginBottom: Spacing['1'],
  },
  headerTitle: { fontFamily: FontFamily.bold },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodRow: {
    flexDirection: 'row',
    gap: Spacing['2'],
    marginBottom: Spacing['1'],
  },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  periodLabel: { fontFamily: FontFamily.bold, fontSize: 12.5 },
  heroCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    padding: Spacing['4'],
    gap: Spacing['3'],
  },
  heroStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 2,
  },
  heroEyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  heroAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  heroNetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  heroNetText: { fontFamily: FontFamily.bold, fontSize: 12 },
  heroStatsRow: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1, alignItems: 'center', gap: 2 },
  heroStatDot: { width: 6, height: 6, borderRadius: 3, marginBottom: 2 },
  heroStatVal: { fontSize: 15, fontFamily: FontFamily.bold },
  heroStatDivider: { width: 1, height: 32 },
  growthRow: { flexDirection: 'row', gap: Spacing['2'] },
  chartCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['4'],
    overflow: 'hidden',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['3'],
  },
  chartSubtitle: { fontFamily: FontFamily.semiBold, letterSpacing: 0.4 },
  chartLegend: { flexDirection: 'row', gap: Spacing['4'] },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  expandBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['4'],
    padding: Spacing['4'],
  },
  donutLegend: { flex: 1, gap: 6 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  catLegendLabel: { flex: 1, fontFamily: FontFamily.semiBold },
  catListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['3'],
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'],
  },
  catIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catInnerDot: { width: 10, height: 10, borderRadius: 5 },
  catListBody: { flex: 1, gap: 2 },
  catListHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  catName: { fontFamily: FontFamily.semiBold, fontSize: 13.5 },
  catAmount: { fontFamily: FontFamily.bold, fontSize: 13.5 },
  catListSub: { flexDirection: 'row', justifyContent: 'space-between' },
  catPct: { fontFamily: FontFamily.bold },
  budgetCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['4'],
    gap: Spacing['3'],
  },
  budgetTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing['3'] },
  budgetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetTitle: { fontFamily: FontFamily.semiBold, fontSize: 13.5 },
  budgetPct: { fontFamily: FontFamily.extraBold, fontSize: 20 },
  llRow: { flexDirection: 'row', gap: Spacing['2'] },
  llCard: {
    flex: 1,
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    padding: Spacing['3'],
    gap: Spacing['2'],
    alignItems: 'center',
  },
  llAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 2.5 },
  llIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  llEyebrow: { fontFamily: FontFamily.bold, fontSize: 12, letterSpacing: 0.6 },
  llStatRow: { flexDirection: 'row', gap: Spacing['4'] },
  llAmount: { fontFamily: FontFamily.bold, fontSize: 14 },
  emiAmount: { fontFamily: FontFamily.bold, fontSize: 12 },
  llOverdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  llOverdueText: { fontFamily: FontFamily.bold, fontSize: 12 },
  insightsGrid: { gap: Spacing['2'] },
  insightCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing['4'],
    gap: Spacing['2'],
    flexDirection: 'row',
    alignItems: 'center',
  },
  insightIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing['2'],
  },
  insightText: { flex: 1, gap: 2 },
  insightTitle: { fontFamily: FontFamily.bold, fontSize: 13, lineHeight: 18 },
  insightBody: { lineHeight: 16 },
});
