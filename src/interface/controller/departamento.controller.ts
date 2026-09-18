import { Request, Response } from 'express';

import { asyncHandler } from '../../application/middleware/asyncHandler';

import * as departamentoService from '../../application/services/departamento.service';

// =====================================================
// LISTAR DEPARTAMENTOS - PROTEGIDO
// =====================================================

export const listar = asyncHandler(
  async (req: Request, res: Response) => {
    res.json(
      await departamentoService.listarDepartamentos()
    );
  }
);

// =====================================================
// LISTAR DEPARTAMENTOS - PÚBLICO
// Usado na criação de conta
// =====================================================

export const listarPublicos = asyncHandler(
  async (req: Request, res: Response) => {
    res.json(
      await departamentoService.listarDepartamentos()
    );
  }
);

// =====================================================
// OBTER DEPARTAMENTO POR ID
// =====================================================

export const obterPorId = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;

    res.json(
      await departamentoService.obterDepartamentoPorId(id)
    );
  }
);

// =====================================================
// CRIAR DEPARTAMENTO
// =====================================================

export const criar = asyncHandler(
  async (req: Request, res: Response) => {
    res.status(201).json(
      await departamentoService.criarDepartamento(req.body)
    );
  }
);

// =====================================================
// ACTUALIZAR DEPARTAMENTO
// =====================================================

export const actualizar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;

    res.json(
      await departamentoService.actualizarDepartamento(
        id,
        req.body
      )
    );
  }
);

// =====================================================
// ELIMINAR DEPARTAMENTO
// =====================================================

// =====================================================
// DESATIVAR DEPARTAMENTO (soft delete)
// =====================================================

export const desativar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;

    res.json(
      await departamentoService.desativarDepartamento(id)
    );
  }
);