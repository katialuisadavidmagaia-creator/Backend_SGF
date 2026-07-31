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
  validate(departamentoIdSchema, 'params'),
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
  validate(departamentoIdSchema, 'params'),
  validate(actualizarDepartamentoSchema),
  departamentoController.actualizar
);

router.delete(
  '/:id',
  autorizar('departamentos', 'eliminar'),
  validate(departamentoIdSchema, 'params'),
  departamentoController.eliminar
);

export default router;