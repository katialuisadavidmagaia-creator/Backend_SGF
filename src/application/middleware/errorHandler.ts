import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../shared/errors/exceptions';

export const errorHandler = (
  erro: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (erro instanceof AppError) {
    return res.status(erro.statusCode).json({
      sucesso: false,
      mensagem: erro.message,
      ...(erro instanceof Object && 'details' in erro ? { detalhes: (erro as any).details } : {}),
    });
  }

  console.error('[ERRO NÃO TRATADO]', erro);

  return res.status(500).json({
    sucesso: false,
    mensagem: 'Erro interno do servidor',
  });
};