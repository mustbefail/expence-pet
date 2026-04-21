import { Ionicons } from '@expo/vector-icons';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

// Default categories from seed.ts mapped to Ionicons names
const CATEGORY_ICONS: Record<string, IoniconName> = {
  Продукти: 'cart-outline',
  Транспорт: 'car-outline',
  'Кафе та ресторани': 'restaurant-outline',
  Розваги: 'game-controller-outline',
  "Здоров'я та аптека": 'medkit-outline',
  'Одяг та взуття': 'shirt-outline',
  'Комунальні послуги': 'home-outline',
  "Зв'язок та інтернет": 'wifi-outline',
  Освіта: 'book-outline',
  Подорожі: 'airplane-outline',
  Подарунки: 'gift-outline',
  Інше: 'apps-outline',
};

// Custom / unrecognized categories → money icon (per product requirement)
const FALLBACK_ICON: IoniconName = 'cash-outline';

export function getCategoryIcon(title: string): IoniconName {
  return CATEGORY_ICONS[title] ?? FALLBACK_ICON;
}

interface CategoryIconProps {
  title: string;
  size?: number;
  color?: string;
}

export function CategoryIcon({ title, size = 20, color = '#C67A52' }: CategoryIconProps) {
  return <Ionicons name={getCategoryIcon(title)} size={size} color={color} />;
}
