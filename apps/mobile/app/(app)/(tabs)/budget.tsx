import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Text, View } from 'react-native';
import { http } from '@/shared/api/http-client';

interface Budget {
  id: string;
  amount: string;
  month: string;
}

function useBudget() {
  return useQuery({
    queryKey: ['budget'],
    queryFn: () => http.get<Budget | null>('/budgets/current'),
  });
}

export default function BudgetScreen() {
  const { data: budget, isLoading } = useBudget();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="border-gray-100 border-b bg-white px-6 pt-14 pb-4">
        <Text className="font-bold text-2xl text-gray-900">Бюджет</Text>
      </View>

      <View className="p-6">
        {budget ? (
          <View className="rounded-2xl bg-white p-6 shadow-sm">
            <Text className="mb-1 text-gray-500 text-sm">Місячний ліміт</Text>
            <Text className="font-bold text-4xl text-gray-900">
              {Number(budget.amount).toFixed(2)} ₴
            </Text>
            <Text className="mt-2 text-gray-400 text-sm">
              {new Date(budget.month).toLocaleDateString('uk-UA', {
                year: 'numeric',
                month: 'long',
              })}
            </Text>
          </View>
        ) : (
          <View className="items-center py-16">
            <Text className="mb-3 text-4xl">💰</Text>
            <Text className="text-base text-gray-500">Бюджет не встановлено</Text>
          </View>
        )}
      </View>
    </View>
  );
}
