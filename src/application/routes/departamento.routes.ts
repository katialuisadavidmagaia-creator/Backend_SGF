import { Router } from 'express';
import { validate } from '../middleware/validate';
import { autorizar } from '../../application/middleware/autorizar';
import {
  criarDepartamentoSchema,
  actualizarDepartamentoSchema,
  departamentoIdSchema,
} from '../../../prisma/departamento.schema';
import * as departamentoController from '../../interface/controller/departamento.controller';

const router = Router();

router.get('/', autorizar('departamentos', 'listar'), departamentoController.listar);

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

router.delete(
  '/:id',
  autorizar('departamentos', 'eliminar'),
  validate(departamentoIdSchema),
  departamentoController.eliminar
);

export default router;