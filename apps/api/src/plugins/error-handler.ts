import type { FastifyError } from 'fastify';
import fp from 'fastify-plugin';
import {
  type FastifyPluginAsyncZod,
  hasZodFastifySchemaValidationErrors,
} from 'fastify-type-provider-zod';
import { AppError } from '@/shared/errors';

const RATE_LIMIT_ERROR_CODE = 429;

const errorHandlerPlugin: FastifyPluginAsyncZod = async (app) => {
  app.setErrorHandler<FastifyError | AppError>((err, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(err)) {
      return reply.code(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Validation error',
        details: err.validation.map((issue) => ({
          field: issue.instancePath.replace(/^\//, '').replaceAll('/', '.'),
          message: issue.message ?? 'Invalid value',
        })),
      });
    }

    if (err instanceof AppError) {
      return reply.status(err.statusCode).send({
        error: err.code,
        message: err.message,
      });
    }

    if (err.statusCode === RATE_LIMIT_ERROR_CODE) {
      err.message = 'You hit the rate limit! Slow down please!';
      return reply.code(429).send(err);
    }

    if (typeof err.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 500) {
      return reply.status(err.statusCode).send({
        error: err.code ?? 'BAD_REQUEST',
        message: err.message,
      });
    }

    request.log.error(err);
    return reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
  });
};

export default fp(errorHandlerPlugin);
