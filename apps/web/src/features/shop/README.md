# features/shop — MOCK ONLY, NOT PROD-READY

This feature is a UI mock for the Shop. It is explicitly **NOT production-ready** and is gated on backend Stage 5 (shop/inventory service). No real money or real points are involved.

## What is mocked

- **Item catalog** — served from `shop.fixtures.ts` (static in-memory array). Stage 5 replaces the `queryFn` in `api.ts` with `http.get<ShopCatalogResponse>('/shop/items')`.
- **Points balance** — injected via `DEMO_POINTS = 1250` in `shop.constants.ts`. The live `useUser().points` field is `undefined` against the current API, so the mock supplies its own number. Stage 5 wires this to the real user balance.
- **Buy action** — `useBuyItem()` is a no-op stub. It resolves immediately and does not mutate any cache. The full optimistic append to the inventory cache is PR2's concern.
- **Sound preview** — the play button in `ShopItemDetail` is always disabled with the label «Звук недоступний у демо». Sound playback is a Stage 5 task.
- **Equip/owned state** — ownership is not tracked in PR1; all items show as unowned. PR2 introduces `useInventory()` and `useEquipItem()`.

## Why shop.schema.ts exists as a web-local file

`shop.schema.ts` is a **type contract**, not a runtime validation boundary. The web app never calls `.parse()` or `.safeParse()` on shop data — Zod is used solely so TypeScript infers the correct shapes (`ShopItem`, `Rarity`, etc.).

The schema lives here (not in `packages/shared`) because there is no live backend contract to align with yet. When Stage 5 ships, the relocation to `packages/shared` is a **literal file move** — the shape will not change, only the package boundary. Do not delete this file as "unused Zod".

## State persistence

Buy/equip state is **in-memory only** and resets on every page reload. This is intentional and documented.

## Stage 5 handoff items

1. Move `shop.schema.ts` → `packages/shared` and update the import in `features/shop/`.
2. Replace `queryFn` in `useShopItems()` with `http.get<ShopCatalogResponse>('/shop/items')`.
3. Replace `useShopPoints()` with `useUser().data?.points` (once backend populates the field).
4. Implement `useBuyItem()` as a real mutation with optimistic inventory append (see PR2).
5. Wire sound playback in `ShopItemDetail` for `SOUND` items.
6. Add `onError` rollback to `useEquipItem()` once the endpoint is live.
