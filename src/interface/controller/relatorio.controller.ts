import { Request, Response } from 'express';
import { asyncHandler } from '../../application/middleware/asyncHandler';
import { ValidationError } from '../../shared/exceptions';
import * as relatorioService from '../../application/service/relatorio.service';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  res.json(await relatorioService.listarRelatorios());
});

export const obterPorId = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  res.json(await relatorioService.obterRelatorioPorId(id));
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new ValidationError({ arquivo: ['Arquivo é obrigatório'] });

  const relatorio = await relatorioService.criarRelatorio(req.body, {
    caminho: req.file.path,
    nomeOriginal: req.file.originalname,
  });
  res.status(201).json(relatorio);
});

export const eliminar = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await relatorioService.eliminarRelatorio(id);
  res.status(204).send();
});