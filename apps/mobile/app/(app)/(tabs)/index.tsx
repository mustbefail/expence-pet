import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { http } from '@/shared/api/http-client';

interface Expense {
  id: string;
  amount: string;
  description: string | null;
  date: string;
  category: { id: number; title: string };
}

function useExpenses() {
  return useQuery({
    queryKey: ['expenses'],
    queryFn: () => http.get<Expense[]>('/expenses'),
  });
}

export default function HomeScreen() {
  const { data, isLoading, refetch, isRefetching } = useExpenses();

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
        <Text className="font-bold text-2xl text-gray-900">Витрати</Text>
      </View>

      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        ListEmptyComponent={
          <View className="items-center py-16">
            <Text className="mb-3 text-4xl">📭</Text>
            <Text className="text-base text-gray-500">Витрат поки немає</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="rounded-xl bg-white p-4 shadow-sm">
            <View className="flex-row items-start justify-between">
              <View className="flex-1">
                <Text className="font-semibold text-gray-900">{item.description}</Text>
                <Text className="mt-0.5 text-gray-400 text-sm">
                  {new Date(item.date).toLocaleDateString('uk-UA')}
                </Text>
              </View>
              <Text className="font-bold text-base text-gray-900">
                {Number(item.amount).toFixed(2)} ₴
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}
