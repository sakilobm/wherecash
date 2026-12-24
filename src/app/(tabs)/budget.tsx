import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppHeader } from '@components/AppHeader';
import { AppText } from '@components/AppText';
import { CalmAuroraBackground } from '@components/CalmAuroraBackground';
import { FAB } from '@components/FAB';
import { useTheme } from '@hooks/useTheme';
import { Spacing, Layout, Radius, FontFamily } from '@constants/index';
import { useBudgetScreen, FILTER_CATEGORIES } from '@features/budget/hooks/useBudgetScreen';
import { BudgetOverviewHero } from '@features/budget/components/BudgetOverviewHero';
import { BudgetSegmentedTabs } from '@features/budget/components/BudgetSegmentedTabs';
import { BudgetCategoryList } from '@features/budget/components/BudgetCategoryList';
import { PlannedPaymentsTimeline } from '@features/budget/components/PlannedPaymentsTimeline';
import { BudgetEmptyState } from '@components/budget/BudgetEmptyState';
import { AddPaymentSheet } from '@components/budget/AddPaymentSheet';
import { AddBudgetLimitSheet } from '@components/budget/AddBudgetLimitSheet';
import { PayPartialSheet } from '@components/budget/PayPartialSheet';

export default function BudgetScreen() {
  const { colors } = useTheme();
  const screen = useBudgetScreen();

  return (
    <SafeAreaView style={[s.safeArea, { backgroundColor: colors.background.primary }]} edges={['top']}>
      <CalmAuroraBackground idPrefix="budget" />
      <Animated.ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: Layout.tabBarHeight + Spacing['8'] }]}
        showsVerticalScrollIndicator={false}
        onScroll={screen.onScroll}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={screen.isLoading} onRefresh={screen.refresh} tintColor={colors.brand.primary} />}
      >
        <AppHeader
          title="Budget"
          subtitle="Monthly spending limits"
          screenLabel="Spending Planner"
          chipLabel={screen.budgets.length > 0 ? `${screen.budgets.length} active` : undefined}
          chipIcon={screen.budgets.length > 0 ? 'shield-checkmark-outline' : undefined}
          noPadding
        />

        {/* 1. Hero Overview Gauge (hidden when no budgets/payments exist yet) */}
        {!screen.isScreenEmpty && (
          <BudgetOverviewHero
            summary={screen.summary}
            hasBudgets={screen.budgets.length > 0}
            onEditLimit={() => screen.handleSetLimit(screen.budgets[0]?.category || 'food')}
          />
        )}

        {screen.isScreenEmpty ? (
          <BudgetEmptyState onSetBudget={() => screen.handleSetLimit(undefined)} />
        ) : (
          <View style={s.contentGap}>
            {/* 2. Focus Tabs (Categories vs Planned Bills) */}
            <BudgetSegmentedTabs
              activeTab={screen.activeTab}
              onTabChange={screen.handleTabChange}
              categoriesCount={screen.spendingBreakdown.length}
              billsCount={screen.payments.length}
            />

            {/* 3. Tab: Categories Breakdown & Limits */}
            {screen.activeTab === 'categories' && (
              <Animated.View entering={FadeInDown.springify().damping(16).stiffness(120)} style={s.tabContent}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categoryFilterBar}>
                  {FILTER_CATEGORIES.map((cat) => {
                    const active = screen.selectedCategory === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => screen.handleCategoryFilter(cat.id)}
                        style={[s.filterChip, { backgroundColor: active ? cat.color + '18' : colors.glass.background, borderColor: active ? cat.color + '4D' : colors.glass.border }]}
                      >
                        <Ionicons name={cat.icon as any} size={13} color={active ? cat.color : colors.text.secondary} />
                        <AppText style={[s.filterChipText, { color: active ? cat.color : colors.text.secondary }]}>{cat.label}</AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <BudgetCategoryList
                  breakdown={screen.filteredBreakdown}
                  viewMode={screen.viewMode}
                  onToggleViewMode={screen.handleToggleViewMode}
                  onDeleteBudget={screen.deleteBudget}
                  onSetBudgetLimit={screen.handleSetLimit}
                />
              </Animated.View>
            )}

            {/* 4. Tab: Planned Payments Timeline */}
            {screen.activeTab === 'bills' && (
              <Animated.View entering={FadeInDown.springify().damping(16).stiffness(120)} style={s.tabContent}>
                <PlannedPaymentsTimeline
                  payments={screen.filteredPayments}
                  onSettle={screen.settlePayment}
                  onDelete={screen.deletePayment}
                  onPress={screen.setActivePartialPayment}
                />
              </Animated.View>
            )}
          </View>
        )}
      </Animated.ScrollView>

      {/* Sheets & Dialogs (lazy-mounted only when open) */}
      {screen.addPaymentVisible && (
        <AddPaymentSheet
          visible
          onClose={screen.closeAddPayment}
          onSubmit={(data) =>
            screen.addPayment({ ...data, isRecurring: data.isRecurring ?? true })
          }
        />
      )}

      {screen.addBudgetVisible && (
        <AddBudgetLimitSheet
          visible
          defaultCategory={screen.limitCategory}
          onClose={screen.closeSetLimit}
        />
      )}

      {!!screen.activePartialPayment && (
        <PayPartialSheet
          visible
          payment={screen.activePartialPayment}
          onClose={() => screen.setActivePartialPayment(null)}
          onSubmit={(amount, accountId, note) => {
            if (screen.activePartialPayment) {
              screen.payPartial(screen.activePartialPayment.id, amount, accountId, note);
            }
          }}
        />
      )}

      <FAB icon="add" onPress={screen.openAddPayment} visible={screen.isFabVisible} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing['5'], paddingTop: Spacing['1'], gap: Spacing['4'] },
  contentGap: { gap: Spacing['4'] },
  tabContent: { gap: Spacing['3'] },
  categoryFilterBar: { paddingVertical: Spacing['1'], gap: Spacing['2'] },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 6, borderRadius: Radius.lg, borderWidth: 1, marginRight: 2 },
  filterChipText: { fontSize: 12, fontFamily: FontFamily.bold },
});
