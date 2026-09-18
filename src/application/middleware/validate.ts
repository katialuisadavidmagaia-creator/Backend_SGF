import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { ValidationError } from '../../shared/errors/exceptions';

export const validate = (schema: ZodTypeAny) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      return next(
        new ValidationError(
          'Dados inválidos',
          resultado.error.flatten()
        )
      );
    }

    // Garante que resultado.data é um objeto antes de aplicar o spread
    if (typeof resultado.data === 'object' && resultado.data !== null) {
      req.body = { ...req.body, ...resultado.data };
    } else {
      req.body = resultado.data;
    }

    next();
  };
};