import { Elysia } from 'elysia';
import { DomainError } from './domain-errors';

export const errorHandlerPlugin = new Elysia({ name: 'error-handler' }).onError(
  ({ error, set }) => {
    if (error instanceof DomainError) {
      set.status = error.statusCode;
      return {
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      };
    }

    set.status = 500;
    return {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message:
          error instanceof Error
            ? error.message
            : 'Erro interno inesperado no servidor.',
      },
    };
  }
);
