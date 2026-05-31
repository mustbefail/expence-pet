export const REFLECTION_DELAY_DAYS = 3;

export const computeReflectionDueAt = (date: Date): Date =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + REFLECTION_DELAY_DAYS),
  );
