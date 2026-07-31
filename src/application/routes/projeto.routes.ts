import { Router } from 'express';
import { autorizar } from '../middleware/autorizar';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/asyncHandler';
import { ProjetoController } from '../../interface/controller/projeto.controller';
import { autenticar } from '../middleware/auth.middleware';
import {
  criarProjetoSchema,
  actualizarProjetoSchema,
  adicionarFuncionarioSchema,
  atualizarStatusSchema,
  idParamSchema,
} from '../../../prisma/projeto.schema';

const router = Router();
const controller = new ProjetoController();

router.use(autenticar);

router.post(
  '/projetos',
  autorizar('projetos', 'criar'),
  validate(criarProjetoSchema),
  asyncHandler(controller.criar.bind(controller))
);

router.get(
  '/projetos',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarTodos.bind(controller))
);

router.get(
  '/projetos/meus',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarPorFuncionario.bind(controller))
);

router.get(
  '/projetos/funcionario/:funcionarioId',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarPorFuncionario.bind(controller))
);

router.get(
  '/projetos/:projetoId',
  autorizar('projetos', 'ver'),
  validate(idParamSchema, 'params'),
  asyncHandler(controller.obterPorId.bind(controller))
);

router.post(
  '/projetos/:projetoId/atribuir',
  autorizar('projetos', 'editar'),
  validate(idParamSchema, 'params'),
  validate(adicionarFuncionarioSchema),
  asyncHandler(controller.atribuirFuncionario.bind(controller))
);

router.put(
  '/projetos/:projetoId/funcionario/:funcionarioId/status',
  autorizar('projetos', 'editar'),
  validate(atualizarStatusSchema),
  asyncHandler(controller.atualizarStatus.bind(controller))
);

router.put(
  '/projetos/:projetoId',
  autorizar('projetos', 'editar'),
  validate(idParamSchema, 'params'),
  validate(actualizarProjetoSchema),
  asyncHandler(controller.actualizar.bind(controller))
);

router.delete(
  '/projetos/:projetoId',
  autorizar('projetos', 'eliminar'),
  validate(idParamSchema, 'params'),
  asyncHandler(controller.eliminar.bind(controller))
);

export default router;