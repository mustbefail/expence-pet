import type { AgentConfig } from '@expense-pet/shared';
import { useInventory } from '@/features/inventory/api';
import { useShopItems } from '@/features/shop/api';
import { cn } from '@/shared/utils/cn';
import { OUTFIT_LABELS } from '../agent.constants';

type Outfit = AgentConfig['agentOutfit'];

type Props = {
  value: Outfit;
  onChange: (value: Outfit) => void;
};

export function AgentOutfitPicker({ value, onChange }: Props) {
  const { data: inventoryItems } = useInventory();
  const { data: catalog } = useShopItems();

  const ownedOutfits = new Set<string>(['default']);

  if (inventoryItems && catalog) {
    const skinMap = new Map(
      catalog.items.filter((i) => i.type === 'SKIN').map((i) => [i.id, i.previewOutfit]),
    );
    for (const inv of inventoryItems) {
      const preview = skinMap.get(inv.itemId);
      if (preview) ownedOutfits.add(preview);
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {(Object.keys(OUTFIT_LABELS) as Outfit[]).map((outfit) => {
        const active = value === outfit;
        const owned = outfit === 'DEFAULT' || ownedOutfits.has(outfit.toLowerCase());
        return (
          <button
            key={outfit}
            type="button"
            onClick={() => owned && onChange(outfit)}
            aria-pressed={active}
            disabled={!owned}
            title={owned ? undefined : 'У магазині'}
            className={cn(
              'rounded-[var(--radius-md)] border px-3 py-2 text-sm transition-colors',
              active
                ? 'border-accent bg-accent-soft text-accent-fg'
                : owned
                  ? 'border-border text-text-secondary hover:border-border-strong'
                  : 'cursor-not-allowed border-border text-text-muted opacity-40',
            )}
          >
            <span className="block truncate">{OUTFIT_LABELS[outfit]}</span>
            {!owned && <span className="mt-0.5 block text-[10px] opacity-60">у магазині</span>}
          </button>
        );
      })}
    </div>
  );
}
