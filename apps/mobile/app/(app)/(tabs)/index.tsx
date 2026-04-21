import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBudget } from '@/features/budgets';
import type { Expense } from '@/features/expenses';
import { useExpenses, useMonthlySpent } from '@/features/expenses';
import { useStreak } from '@/features/streaks';
import { CategoryIcon, COLORS, EmptyState, FullScreenLoader, ProgressBar } from '@/shared/ui';

function BudgetCard({ spent, limit, month }: { spent: number; limit: number; month: string }) {
  const progress = limit > 0 ? spent / limit : 0;
  const remaining = Math.max(0, limit - spent);

  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 20,
        gap: 14,
        borderWidth: 1,
        borderColor: COLORS.line,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>{month}</Text>
      <ProgressBar progress={progress} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.ink }}>
            {spent.toFixed(0)} ₴
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '500', color: COLORS.ink3 }}>Витрачено</Text>
        </View>
        <View style={{ gap: 2, alignItems: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.ink2 }}>
            {limit.toFixed(0)} ₴
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '500', color: COLORS.ink3 }}>Ліміт</Text>
        </View>
        <View style={{ gap: 2, alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.ok }}>
            {remaining.toFixed(0)} ₴
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '500', color: COLORS.ink3 }}>Залишок</Text>
        </View>
      </View>
    </View>
  );
}

function PointsStreakRow({ streak, points }: { streak: number; points: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.card,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          borderWidth: 1,
          borderColor: COLORS.line,
        }}
      >
        <Text style={{ fontSize: 22 }}>⭐</Text>
        <Text style={{ fontSize: 24, fontWeight: '600', color: COLORS.ink }}>
          {points.toLocaleString()}
        </Text>
        <Text style={{ fontSize: 13, fontWeight: '500', color: COLORS.ink3 }}>очків</Text>
      </View>
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.card,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          borderWidth: 1,
          borderColor: COLORS.line,
        }}
      >
        <Text style={{ fontSize: 22 }}>🔥</Text>
        <Text style={{ fontSize: 24, fontWeight: '600', color: COLORS.accent }}>{streak}</Text>
        <Text style={{ fontSize: 13, fontWeight: '500', color: COLORS.ink3 }}>днів</Text>
      </View>
    </View>
  );
}

function DailyTaskCard() {
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderColor: COLORS.line,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 40,
          backgroundColor: COLORS.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 20 }}>📝</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.ink }}>
          Додай витрату сьогодні
        </Text>
        <Text style={{ fontSize: 12, color: COLORS.ink3, marginTop: 2 }}>
          Щоденне завдання • +10 очків
        </Text>
      </View>
      <View
        style={{
          backgroundColor: COLORS.accentSoft,
          borderRadius: 8,
          paddingHorizontal: 10,
          paddingVertical: 4,
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: '500', color: COLORS.accent }}>Виконати</Text>
      </View>
    </View>
  );
}

const ExpenseRow = memo(function ExpenseRow({ item }: { item: Expense }) {
  const amount = Number(item.amount);
  const date = new Date(item.date).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 12,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: COLORS.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CategoryIcon title={item.category.title} size={18} color={COLORS.accent} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 14, fontWeight: '500', color: COLORS.ink }} numberOfLines={1}>
          {item.description ?? item.category.title}
        </Text>
        <Text style={{ fontSize: 12, color: COLORS.ink3 }}>{item.category.title}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>
          -{amount.toFixed(0)} ₴
        </Text>
        <Text style={{ fontSize: 12, color: COLORS.ink3 }}>{date}</Text>
      </View>
    </View>
  );
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { data: budget } = useBudget();
  const { data: spent = 0 } = useMonthlySpent();
  const { data: expenses, isLoading, refetch, isRefetching } = useExpenses();
  const { data: streak = 7 } = useStreak();

  if (isLoading) return <FullScreenLoader />;

  const limit = budget ? Number(budget.amount) : 0;
  const monthLabel = budget
    ? new Date(`${budget.month}-01T00:00:00`).toLocaleDateString('uk-UA', {
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' });

  const recentExpenses = (expenses?.expenses ?? []).slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 4,
          paddingBottom: 12,
          paddingHorizontal: 24,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: COLORS.page,
        }}
      >
        <Text style={{ fontSize: 34, fontWeight: '600', color: COLORS.ink, letterSpacing: -0.5 }}>
          Головна
        </Text>
        <Pressable
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: COLORS.card,
            borderWidth: 1,
            borderColor: COLORS.line,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="notifications-outline" size={20} color={COLORS.ink} />
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 104, gap: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.accent} />
        }
      >
        {/* Budget Card */}
        <BudgetCard spent={spent} limit={limit} month={monthLabel} />

        {/* Points + Streak */}
        <PointsStreakRow streak={streak} points={1250} />

        {/* Daily Task */}
        <DailyTaskCard />

        {/* Recent Expenses */}
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>
            Останні витрати
          </Text>
          <View
            style={{
              backgroundColor: COLORS.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: COLORS.line,
            }}
          >
            {recentExpenses.length === 0 ? (
              <EmptyState emoji="📭" title="Витрат поки немає" subtitle="Додайте першу витрату" />
            ) : (
              recentExpenses.map((item, idx) => (
                <View key={item.id}>
                  <ExpenseRow item={item} />
                  {idx < recentExpenses.length - 1 && (
                    <View
                      style={{
                        height: 1,
                        backgroundColor: COLORS.line,
                        marginHorizontal: 16,
                      }}
                    />
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
