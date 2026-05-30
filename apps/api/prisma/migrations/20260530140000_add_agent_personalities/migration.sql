-- Add two AiPersonality enum values: BITTER (caustic/dramatic) and UNHINGED (uncensored 18+).
-- Postgres 12+ allows ALTER TYPE ... ADD VALUE inside a transaction as long as the new
-- value is not used in the same transaction (it is not used here).
ALTER TYPE "AiPersonality" ADD VALUE 'BITTER';
ALTER TYPE "AiPersonality" ADD VALUE 'UNHINGED';
