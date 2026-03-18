import { Pressable, Text, View } from 'react-native';
import { useAuth } from '@/shared/auth/auth-provider';

export default function ProfileScreen() {
  const { logout } = useAuth();

  return (
    <View className="flex-1 bg-gray-50">
      <View className="border-gray-100 border-b bg-white px-6 pt-14 pb-4">
        <Text className="font-bold text-2xl text-gray-900">Профіль</Text>
      </View>

      <View className="gap-4 p-6">
        <View className="rounded-xl bg-white p-4">
          <Text className="text-gray-500 text-sm">Expense Pet</Text>
          <Text className="mt-1 font-medium text-gray-900">Версія 1.0.0</Text>
        </View>

        <Pressable className="items-center rounded-xl bg-danger p-4" onPress={logout}>
          <Text className="font-semibold text-white">Вийти</Text>
        </Pressable>
      </View>
    </View>
  );
}
