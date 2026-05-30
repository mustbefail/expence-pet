import { Prisma } from '@/prisma/client';
import { type AppError, ConflictError, NotFoundError } from './errors';

const PRISMA_ERROR_MAP: Record<string, () => AppError> = {
  P2025: () => new NotFoundError(),
  P2002: () => new ConflictError(),
};

export function handlePrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const factory = PRISMA_ERROR_MAP[error.code];
    if (factory) throw factory();
  }
  throw error;
}
