import fp from 'fastify-plugin';
import {
  type FastifyPluginAsyncZod,
  hasZodFastifySchemaValidationErrors,
} from 'fastify-type-provider-zod';
import { AppError } from '../shared/errors';

const errorHandlerPlugin: FastifyPluginAsyncZod = async (app) => {
  app.setErrorHandler((err, request, reply) => {
    // Zod validation errors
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

    // Our business errors
    if (err instanceof AppError) {
      return reply.status(err.statusCode).send({
        error: err.code,
        message: err.message,
      });
    }

    // Everything else → 500
    request.log.error(err);
    return reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
  });
};

export default fp(errorHandlerPlugin);
