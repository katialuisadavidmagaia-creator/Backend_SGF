import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../../shared/exceptions';

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      erro: err.codigo,
      mensagem: err.message,
      detalhes: err.detalhes,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      erro: 'VALIDATION_ERROR',
      mensagem: 'Dados inválidos',
      detalhes: err.flatten().fieldErrors,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        erro: 'CONFLICT',
        mensagem: `Já existe um registo com esse valor único (${err.meta?.target})`,
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ erro: 'NOT_FOUND', mensagem: 'Registo não encontrado' });
    }
  }

  console.error(err);
  return res.status(500).json({ erro: 'INTERNAL_ERROR', mensagem: 'Erro interno do servidor' });
}