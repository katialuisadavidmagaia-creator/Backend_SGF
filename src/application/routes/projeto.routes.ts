import { Router } from 'express';

import { autorizar } from '../middleware/autorizar';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/asyncHandler';
import { autenticar } from '../middleware/auth.middleware';

import { ProjetoController } from '../../interface/controller/projeto.controller';

import {
  criarProjetoSchema,
  actualizarProjetoSchema,
  adicionarFuncionarioSchema,
  atualizarStatusSchema,
  idParamSchema,
} from '../schemas/projeto.schema';

import { resumo } from '../../interface/controller/projeto.controller';

const router = Router();

const controller = new ProjetoController();

// Aplica autenticação a todas as rotas
router.use(autenticar);

/*
|--------------------------------------------------------------------------
| ROTAS ESPECÍFICAS
|--------------------------------------------------------------------------
*/

router.get(
  '/resumo',
  autorizar('projetos', 'ver'),
  asyncHandler(resumo)
);

// ✅ Rota para obter apenas os projetos do funcionário ligado
router.get(
  '/meus',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarPorFuncionario.bind(controller))
);

router.get(
  '/funcionario/:funcionarioId',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarPorFuncionario.bind(controller))
);

/*
|--------------------------------------------------------------------------
| CRIAR
|--------------------------------------------------------------------------
*/

router.post(
  '/',
  autorizar('projetos', 'criar'),
  validate(criarProjetoSchema),
  asyncHandler(controller.criar.bind(controller))
);

/*
|--------------------------------------------------------------------------
| LISTAR
|--------------------------------------------------------------------------
*/

router.get(
  '/',
  autorizar('projetos', 'ver'),
  asyncHandler(controller.listarTodos.bind(controller))
);

/*
|--------------------------------------------------------------------------
| OBTER POR ID
|--------------------------------------------------------------------------
*/

router.get(
  '/:projetoId',
  autorizar('projetos', 'ver'),
  validate(idParamSchema),
  asyncHandler(controller.obterPorId.bind(controller))
);

/*
|--------------------------------------------------------------------------
| ATRIBUIR FUNCIONÁRIO
|--------------------------------------------------------------------------
*/

router.post(
  '/:projetoId/atribuir',
  autorizar('projetos', 'editar'),
  validate(idParamSchema),
  validate(adicionarFuncionarioSchema),
  asyncHandler(controller.atribuirFuncionario.bind(controller))
);

/*
|--------------------------------------------------------------------------
| ATUALIZAR STATUS DO FUNCIONÁRIO NO PROJETO
|--------------------------------------------------------------------------
*/

// ✅ Rota para atualizar o estado/status do projeto
router.patch(
  '/:projetoId/funcionario/:funcionarioId/status',
  autorizar('projetos', 'editar'),
  validate(atualizarStatusSchema),
  asyncHandler(controller.atualizarStatus.bind(controller))
);

/*
|--------------------------------------------------------------------------
| ATUALIZAR PROJETO
|--------------------------------------------------------------------------
*/

router.put(
  '/:projetoId',
  autorizar('projetos', 'editar'),
  validate(idParamSchema),
  validate(actualizarProjetoSchema),
  asyncHandler(controller.actualizar.bind(controller))
);

/*
|--------------------------------------------------------------------------
| ELIMINAR
|--------------------------------------------------------------------------
*/

router.delete(
  '/:projetoId',
  autorizar('projetos', 'eliminar'),
  validate(idParamSchema),
  asyncHandler(controller.eliminar.bind(controller))
);

export default router; 