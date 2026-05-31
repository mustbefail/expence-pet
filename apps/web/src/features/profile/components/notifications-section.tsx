import { Card } from '@/shared/ui';
import { SettingsRow } from './settings-row';

export function NotificationsSection() {
  return (
    <Card>
      <h2 className="mb-1 font-semibold text-text-primary">Сповіщення</h2>
      <SettingsRow label="Пуш-сповіщення" description="Зʼявляться у майбутньому оновленні" />
    </Card>
  );
}
