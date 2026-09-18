
import { Router } from 'express';

import { validate } from '../middleware/validate';

import { autorizar } from '../../application/middleware/autorizar';

import {
  criarDepartamentoSchema,
  actualizarDepartamentoSchema,
  departamentoIdSchema,
} from '../schemas/departamento.schema';

import * as departamentoController from '../../interface/controller/departamento.controller';

const router = Router();

/*
 * =========================================================
 * ROTA PÚBLICA
 * =========================================================
 *
 * Usada pela página de criação de conta para permitir
 * que o utilizador escolha um departamento antes de fazer login.
 */
router.get(
  '/publicos',
  departamentoController.listarPublicos
);

/*
 * =========================================================
 * ROTAS PROTEGIDAS
 * =========================================================
 */

router.get(
  '/',
  autorizar('departamentos', 'listar'),
  departamentoController.listar
);

router.get(
  '/:id',
  autorizar('departamentos', 'listar'),
  validate(departamentoIdSchema),
  departamentoController.obterPorId
);

router.post(
  '/',
  autorizar('departamentos', 'criar'),
  validate(criarDepartamentoSchema),
  departamentoController.criar
);

router.put(
  '/:id',
  autorizar('departamentos', 'editar'),
  validate(departamentoIdSchema),
  validate(actualizarDepartamentoSchema),
  departamentoController.actualizar
);

router.patch(
  '/:id/desativar',
  autorizar('departamentos', 'eliminar'),
  validate(departamentoIdSchema),
  departamentoController.desativar
);
export default router;
