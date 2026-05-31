# features/shop

Shop and inventory feature backed by the real Stage 5 backend.

## What is live

- **Item catalog** — `GET /shop/items` via `useShopItems()`. Backend returns UPPERCASE `previewOutfit`; `api.ts` maps it to lowercase before components see it.
- **Item detail** — `GET /shop/items/:id` via `useShopItem(id)`.
- **Points balance** — `useShopPoints()` reads `useUser().data.points` (real balance from `GET /user`).
- **Buy action** — `useBuyItem()` posts to `POST /shop/buy`; on success invalidates catalog, inventory, and user (points).
- **Inventory** — `GET /shop/inventory` via `useInventory()` in `features/inventory/api.ts`.
- **Equip/unequip** — `PATCH /shop/equip` via `useEquipItem()`; on success invalidates inventory, user, and agent (cosmetic columns update).
- **Owned-vs-locked picker** — `AgentOutfitPicker` gates outfit selection on real ownership; unowned outfits are visually dimmed with a «у магазині» hint.
- **Background render** — equipped `agentBackground` from `GET /agent` is rendered as a gradient layer behind the pet in the AI panel.
- **Settlement** — `POST /budgets/settle` is called once on authenticated app load to accrue completed-month points.

## Sound playback

Sound items appear in the shop and inventory and equip correctly (persists `agentSound` on the user). Audio **playback is not implemented** — no audio assets exist in the repo. The disabled play button in `ShopItemDetail` remains until assets are added.

## Why shop.schema.ts exists as a web-local file

`shop.schema.ts` is a type contract only — Zod is used for TypeScript inference, not runtime validation. Relocation to `packages/shared` is a future cleanup; the shape matches the backend contract.
