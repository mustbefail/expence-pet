import { ScrollView, Text, View } from 'react-native';
import { useBudget } from '@/features/budgets';
import { useMonthlySpent } from '@/features/expenses';
import { COLORS, EmptyState, FullScreenLoader, ProgressBar, ScreenHeader } from '@/shared/ui';

const PREV_MONTHS = [
  { label: 'Лютий 2026', spent: 18200, limit: 20000, points: 320, overBudget: false },
  { label: 'Січень 2026', spent: 21500, limit: 20000, points: 80, overBudget: true },
  { label: 'Грудень 2025', spent: 15800, limit: 18000, points: 450, overBudget: false },
];

export default function BudgetScreen() {
  const { data: budget, isLoading } = useBudget();
  const { data: spent = 0 } = useMonthlySpent();

  if (isLoading) return <FullScreenLoader />;

  const limit = budget ? Number(budget.amount) : 0;
  const progress = limit > 0 ? spent / limit : 0;
  const remaining = Math.max(0, limit - spent);
  const percent = Math.round(progress * 100);

  const monthLabel = budget
    ? new Date(`${budget.month}-01T00:00:00`).toLocaleDateString('uk-UA', {
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="Бюджет" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 104, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {budget ? (
          <>
            {/* Limit Card */}
            <View
              style={{
                backgroundColor: COLORS.card,
                borderRadius: 16,
                padding: 20,
                gap: 16,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: '600',
                    color: COLORS.ink,
                    letterSpacing: -0.3,
                  }}
                >
                  {monthLabel}
                </Text>
                <View
                  style={{
                    backgroundColor: COLORS.accentSoft,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '500', color: COLORS.accent }}>
                    Змінити
                  </Text>
                </View>
              </View>

              <ProgressBar progress={progress} />

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ gap: 2 }}>
                  <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.ink }}>
                    {spent.toFixed(0)} ₴
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '500', color: COLORS.ink3 }}>
                    Витрачено
                  </Text>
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
                  <Text style={{ fontSize: 11, fontWeight: '500', color: COLORS.ink3 }}>
                    Залишок
                  </Text>
                </View>
              </View>

              <View
                style={{
                  backgroundColor: COLORS.accentSoft,
                  borderRadius: 8,
                  paddingVertical: 10,
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '500', color: COLORS.accent }}>
                  {percent}% бюджету використано
                </Text>
              </View>
            </View>

            {/* History */}
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>
                Попередні місяці
              </Text>
              <View style={{ backgroundColor: COLORS.card, borderRadius: 16 }}>
                {PREV_MONTHS.map((month, idx) => {
                  const pointsColor = month.overBudget ? COLORS.danger : COLORS.ok;
                  return (
                    <View key={month.label}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingHorizontal: 16,
                          paddingVertical: 14,
                        }}
                      >
                        <View style={{ gap: 2 }}>
                          <Text style={{ fontSize: 14, fontWeight: '500', color: COLORS.ink }}>
                            {month.label}
                          </Text>
                          <Text style={{ fontSize: 12, color: COLORS.ink3 }}>
                            {month.spent.toLocaleString()} / {month.limit.toLocaleString()} ₴
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Text style={{ fontSize: 13, fontWeight: '600', color: pointsColor }}>
                            +{month.points}
                          </Text>
                          <Text style={{ fontSize: 11, color: pointsColor }}>очків</Text>
                        </View>
                      </View>
                      {idx < PREV_MONTHS.length - 1 && (
                        <View
                          style={{ height: 1, backgroundColor: COLORS.line, marginHorizontal: 16 }}
                        />
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          </>
        ) : (
          <EmptyState
            emoji="💰"
            title="Бюджет не встановлено"
            subtitle="Зверніться до адміністратора"
            variant="card"
          />
        )}
      </ScrollView>
    </View>
  );
}
