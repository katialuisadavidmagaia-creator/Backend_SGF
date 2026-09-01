import { NextFunction, Request, Response } from 'express';
import { ZodSchema, z } from 'zod';
import { ValidationError } from '../../shared/errors/exceptions';

export const validate = (schema: ZodSchema) => {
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

    req.body = resultado.data;
    next();
  };
};