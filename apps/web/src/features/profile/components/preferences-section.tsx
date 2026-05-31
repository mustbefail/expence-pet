'use client';

import { useUpdateUser } from '@/features/user/api';
import { Card, Select, ThemeToggle } from '@/shared/ui';
import { CURRENCY_OPTIONS } from '../profile.constants';
import { SettingsRow } from './settings-row';

export function PreferencesSection({ currency }: { currency: string }) {
  const updateUser = useUpdateUser();

  return (
    <Card>
      <h2 className="mb-1 font-semibold text-text-primary">Налаштування</h2>
      <div className="divide-y divide-border">
        <SettingsRow label="Тема" description="Світла або темна">
          <ThemeToggle />
        </SettingsRow>
        <SettingsRow label="Валюта">
          <Select
            value={currency}
            disabled={updateUser.isPending}
            onChange={(e) => updateUser.mutate({ currency: e.target.value })}
            className="w-24"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </SettingsRow>
      </div>
    </Card>
  );
}
