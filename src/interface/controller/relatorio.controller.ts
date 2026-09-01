import { Request, Response } from 'express';
import { asyncHandler } from '../../application/middleware/asyncHandler';
import { ValidationError } from '../../shared/errors/exceptions';
import * as relatorioService from '../../application/services/relatorio.service';
import {listarRelatoriosPorFuncionario,listarRelatoriosPendentes,aprovarRelatorio,rejeitarRelatorio,} from '../../application/services/relatorio.service';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  res.json(await relatorioService.listarRelatorios());
});

export const obterPorId = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  res.json(await relatorioService.obterRelatorioPorId(id));
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  if (!(req as any) .file) throw new ValidationError('Arquivo é obrigatório');

  const relatorio = await relatorioService.criarRelatorio(req.body, {
    caminho: (req as any).file.path,
    nomeOriginal:(req as any).file.originalname,
  });
  res.status(201).json(relatorio);
});

export const eliminar = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await relatorioService.eliminarRelatorio(id);
  res.status(204).send();
});


 
interface RequestAutenticado extends Request {
  funcionario?: { id: number; role: 'ADMIN' | 'RH' | 'FUNCIONARIO' };
}
 
export async function meus(req: RequestAutenticado, res: Response) {
  const funcionarioId = req.funcionario!.id;
  const relatorios = await listarRelatoriosPorFuncionario(funcionarioId);
  res.json(relatorios);
}
 
export async function pendentes(_req: Request, res: Response) {
  const relatorios = await listarRelatoriosPendentes();
  res.json(relatorios);
}
 
export async function aprovar(req: Request, res: Response) {
  const id = Number(req.params.id);
  const relatorio = await aprovarRelatorio(id);
  res.json(relatorio);
}
 
export async function rejeitar(req: Request, res: Response) {
  const id = Number(req.params.id);
  const relatorio = await rejeitarRelatorio(id);
  res.json(relatorio);
}
 