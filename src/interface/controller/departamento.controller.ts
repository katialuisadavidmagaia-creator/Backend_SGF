import { Request, Response } from 'express';
import { asyncHandler } from '../../application/middleware/asyncHandler';
import * as departamentoService from '../../application/services/departamento.service';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  res.json(await departamentoService.listarDepartamentos());
});

export const obterPorId = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  res.json(await departamentoService.obterDepartamentoPorId(id));
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  res.status(201).json(await departamentoService.criarDepartamento(req.body));
});

export const actualizar = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  res.json(await departamentoService.actualizarDepartamento(id, req.body));
});

export const eliminar = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  await departamentoService.eliminarDepartamento(id);
  res.status(204).send();
});