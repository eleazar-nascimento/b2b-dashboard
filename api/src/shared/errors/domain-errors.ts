export class DomainError extends Error {
  constructor(
    public readonly message: string,
    public readonly code: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class EntityNotFoundError extends DomainError {
  constructor(entityName: string, identifier: string) {
    super(
      `${entityName} com identificador "${identifier}" não foi encontrado.`,
      'ENTITY_NOT_FOUND',
      404
    );
  }
}

export class InvalidPaginationError extends DomainError {
  constructor(reason: string) {
    super(reason, 'INVALID_PAGINATION', 422);
  }
}
