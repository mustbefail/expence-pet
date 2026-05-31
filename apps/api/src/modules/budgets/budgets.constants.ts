const SPEND_TIERS = [
  { maxRatio: 0.5, mult: 1.5 },
  { maxRatio: 0.8, mult: 1.2 },
  { maxRatio: 1.0, mult: 1.0 },
  { maxRatio: 1.2, mult: 0.5 },
] as const;

export const SPEND_MULTIPLIER_FLOOR = 0.2;

export const spendMultiplier = (ratio: number): number =>
  SPEND_TIERS.find((t) => ratio <= t.maxRatio)?.mult ?? SPEND_MULTIPLIER_FLOOR;

const HONESTY_TIERS = [
  { minRatio: 0.8, mult: 1.2 },
  { minRatio: 0.5, mult: 1.0 },
  { minRatio: 0.3, mult: 0.7 },
] as const;

export const HONESTY_MULTIPLIER_FLOOR = 0.4;

export const honestyMultiplier = (ratio: number): number =>
  HONESTY_TIERS.find((t) => ratio >= t.minRatio)?.mult ?? HONESTY_MULTIPLIER_FLOOR;
