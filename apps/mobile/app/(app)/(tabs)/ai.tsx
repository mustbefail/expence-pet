import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import type { AiObservation } from '@/features/agent';
import { useObservations } from '@/features/agent';
import { COLORS, EmptyState, ProgressBar, ScreenHeader, StyledTextInput } from '@/shared/ui';

type Character = 'sarcastic' | 'friendly' | 'strict' | 'neutral';
type Gender = 'male' | 'female' | 'neutral';
type Outfit = 'default' | 'casual' | 'formal';

const CHARACTERS: { key: Character; emoji: string; label: string }[] = [
  { key: 'sarcastic', emoji: '😏', label: 'Саркаст.' },
  { key: 'friendly', emoji: '😊', label: 'Дружній' },
  { key: 'strict', emoji: '😤', label: 'Суворий' },
  { key: 'neutral', emoji: '😐', label: 'Нейтр.' },
];

const GENDERS: { key: Gender; label: string }[] = [
  { key: 'male', label: '♂ Чоловічий' },
  { key: 'female', label: '♀ Жіночий' },
  { key: 'neutral', label: '⚪ Нейтр.' },
];

const OUTFITS: { key: Outfit; emoji: string; label: string }[] = [
  { key: 'default', emoji: '👔', label: 'Default' },
  { key: 'casual', emoji: '👕', label: 'Casual' },
  { key: 'formal', emoji: '🤵', label: 'Formal' },
];

function PickerGrid<T extends string>({
  items,
  selected,
  onSelect,
}: {
  items: { key: T; emoji?: string; label: string }[];
  selected: T;
  onSelect: (key: T) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {items.map((item) => {
        const isSelected = selected === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              paddingVertical: 14,
              minHeight: 60,
              borderRadius: 8,
              borderWidth: isSelected ? 2 : 1.5,
              backgroundColor: isSelected ? COLORS.accentSoft : COLORS.card,
              borderColor: isSelected ? COLORS.accent : COLORS.line,
              opacity: pressed ? 0.8 : 1,
              elevation: isSelected ? 0 : 1,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: isSelected ? 0 : 0.06,
              shadowRadius: 2,
            })}
          >
            {item.emoji && <Text style={{ fontSize: 18 }}>{item.emoji}</Text>}
            <Text
              style={{
                fontSize: 10,
                fontWeight: '500',
                color: isSelected ? COLORS.accent : COLORS.ink2,
                textAlign: 'center',
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ObservationCard({ item }: { item: AiObservation }) {
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.line,
        padding: 16,
        gap: 8,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {item.tag && (
          <View
            style={{
              backgroundColor: COLORS.accentSoft,
              borderRadius: 36,
              paddingHorizontal: 8,
              paddingVertical: 2,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '500', color: COLORS.accent }}>
              {item.tag}
            </Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <ProgressBar progress={item.weight} />
        </View>
      </View>
      <Text style={{ fontSize: 13, color: COLORS.ink2 }}>{item.summary}</Text>
    </View>
  );
}

export default function AIScreen() {
  const { data: observations, isLoading } = useObservations();
  const [name, setName] = useState('Пет');
  const [character, setCharacter] = useState<Character>('friendly');
  const [gender, setGender] = useState<Gender>('male');
  const [outfit, setOutfit] = useState<Outfit>('default');

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.page }}>
      <ScreenHeader title="AI-Асистент" small />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 104, gap: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 16 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: COLORS.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 36 }}>🤖</Text>
          </View>
          <Text style={{ fontSize: 24, fontWeight: '600', color: COLORS.ink }}>Пет</Text>
          <Text style={{ fontSize: 13, color: COLORS.ink3 }}>Ваш фінансовий AI-помічник</Text>
        </View>

        {/* Name */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Ім'я асистента</Text>
          <StyledTextInput placeholder="Пет" value={name} onChangeText={setName} />
        </View>

        {/* Character */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Характер</Text>
          <PickerGrid items={CHARACTERS} selected={character} onSelect={setCharacter} />
        </View>

        {/* Gender */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Гендер</Text>
          <PickerGrid items={GENDERS} selected={gender} onSelect={setGender} />
        </View>

        {/* Outfit */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Образ</Text>
          <PickerGrid items={OUTFITS} selected={outfit} onSelect={setOutfit} />
        </View>

        {/* Observations */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.ink }}>Спостереження</Text>
          {isLoading ? (
            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
              <ActivityIndicator color={COLORS.accent} />
            </View>
          ) : observations && observations.length > 0 ? (
            <View style={{ gap: 8 }}>
              {observations.map((obs) => (
                <ObservationCard key={obs.id} item={obs} />
              ))}
            </View>
          ) : (
            <EmptyState
              emoji="🔍"
              title="Спостережень поки немає"
              subtitle="Додайте більше витрат для аналізу"
              variant="card"
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
