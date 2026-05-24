import type { ReactNode } from 'react';
import {
  IconBox,
  IconCat,
  IconChart,
  IconEye,
  IconHome,
  IconList,
  IconSettings,
  IconShop,
  IconSparkle,
  IconUser,
  IconWallet,
} from '@/shared/ui';

export type NavItem = {
  id: string;
  href: string;
  label: string;
  icon: (props: { size?: number }) => ReactNode;
  badge?: string | number;
  enabled: boolean;
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { id: 'dashboard', href: '/', label: 'Головна', icon: IconHome, enabled: true },
      { id: 'expenses', href: '/expenses', label: 'Витрати', icon: IconList, enabled: true },
      { id: 'budgets', href: '/budgets', label: 'Бюджет', icon: IconWallet, enabled: true },
      { id: 'analytics', href: '/analytics', label: 'Аналітика', icon: IconChart, enabled: false },
    ],
  },
  {
    label: 'Гра',
    items: [
      { id: 'shop', href: '/shop', label: 'Магазин', icon: IconShop, enabled: false },
      { id: 'inventory', href: '/inventory', label: 'Інвентар', icon: IconBox, enabled: false },
    ],
  },
  {
    label: 'Кіт',
    items: [
      { id: 'agent', href: '/agent', label: 'Кіт', icon: IconCat, enabled: true },
      {
        id: 'observations',
        href: '/agent/observations',
        label: 'Спостереження',
        icon: IconEye,
        enabled: false,
      },
      {
        id: 'reflections',
        href: '/reflections',
        label: 'Рефлексії',
        icon: IconSparkle,
        enabled: false,
      },
    ],
  },
  {
    label: 'Налаштування',
    items: [
      {
        id: 'categories',
        href: '/categories',
        label: 'Категорії',
        icon: IconSettings,
        enabled: true,
      },
      { id: 'profile', href: '/profile', label: 'Профіль', icon: IconUser, enabled: true },
    ],
  },
];
