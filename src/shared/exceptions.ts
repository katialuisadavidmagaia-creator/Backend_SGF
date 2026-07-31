export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly codigo: string;

  constructor(message: string, public readonly detalhes?: unknown) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  readonly statusCode = 404;
  readonly codigo = 'NOT_FOUND';

  constructor(recurso: string, id?: string | number) {
    super(id ? `${recurso} com id ${id} não encontrado(a)` : `${recurso} não encontrado(a)`);
  }
}

export class ConflictError extends AppError {
  readonly statusCode = 409;
  readonly codigo = 'CONFLICT';

  constructor(message: string) {
    super(message);
  }
}

export class ValidationError extends AppError {
  readonly statusCode = 400;
  readonly codigo = 'VALIDATION_ERROR';

  constructor(detalhes: unknown) {
    super('Dados inválidos', detalhes);
  }
}

export class ForbiddenError extends AppError {
  readonly statusCode = 403;
  readonly codigo = 'FORBIDDEN';

  constructor(message = 'Sem permissão para esta acção') {
    super(message);
  }
}

export class UnauthorizedError extends AppError {
  readonly statusCode = 401;
  readonly codigo = 'UNAUTHORIZED';

  constructor(message = 'Não autenticado') {
    super(message);
  }
}