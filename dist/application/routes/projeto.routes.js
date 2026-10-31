"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const autorizar_1 = require("../middleware/autorizar");
const validate_1 = require("../middleware/validate");
const asyncHandler_1 = require("../middleware/asyncHandler");
const auth_middleware_1 = require("../middleware/auth.middleware");
const projeto_controller_1 = require("../../interface/controller/projeto.controller");
const projeto_schema_1 = require("../schemas/projeto.schema");
const projeto_controller_2 = require("../../interface/controller/projeto.controller");
const router = (0, express_1.Router)();
const controller = new projeto_controller_1.ProjetoController();
// Aplica autenticação a todas as rotas
router.use(auth_middleware_1.autenticar);
/*
|--------------------------------------------------------------------------
| ROTAS ESPECÍFICAS
|--------------------------------------------------------------------------
*/
router.get('/resumo', (0, autorizar_1.autorizar)('projetos', 'ver'), (0, asyncHandler_1.asyncHandler)(projeto_controller_2.resumo));
// ✅ Rota para obter apenas os projetos do funcionário ligado
router.get('/meus', (0, autorizar_1.autorizar)('projetos', 'ver'), (0, asyncHandler_1.asyncHandler)(controller.listarPorFuncionario.bind(controller)));
router.get('/funcionario/:funcionarioId', (0, autorizar_1.autorizar)('projetos', 'ver'), (0, asyncHandler_1.asyncHandler)(controller.listarPorFuncionario.bind(controller)));
/*
|--------------------------------------------------------------------------
| CRIAR
|--------------------------------------------------------------------------
*/
router.post('/', (0, autorizar_1.autorizar)('projetos', 'criar'), (0, validate_1.validate)(projeto_schema_1.criarProjetoSchema), (0, asyncHandler_1.asyncHandler)(controller.criar.bind(controller)));
/*
|--------------------------------------------------------------------------
| LISTAR
|--------------------------------------------------------------------------
*/
router.get('/', (0, autorizar_1.autorizar)('projetos', 'ver'), (0, asyncHandler_1.asyncHandler)(controller.listarTodos.bind(controller)));
/*
|--------------------------------------------------------------------------
| OBTER POR ID
|--------------------------------------------------------------------------
*/
router.get('/:projetoId', (0, autorizar_1.autorizar)('projetos', 'ver'), (0, validate_1.validate)(projeto_schema_1.idParamSchema), (0, asyncHandler_1.asyncHandler)(controller.obterPorId.bind(controller)));
/*
|--------------------------------------------------------------------------
| ATRIBUIR FUNCIONÁRIO
|--------------------------------------------------------------------------
*/
router.post('/:projetoId/atribuir', (0, autorizar_1.autorizar)('projetos', 'editar'), (0, validate_1.validate)(projeto_schema_1.idParamSchema), (0, validate_1.validate)(projeto_schema_1.adicionarFuncionarioSchema), (0, asyncHandler_1.asyncHandler)(controller.atribuirFuncionario.bind(controller)));
/*
|--------------------------------------------------------------------------
| ATUALIZAR STATUS DO FUNCIONÁRIO NO PROJETO
|--------------------------------------------------------------------------
*/
// ✅ Rota para atualizar o estado/status do projeto
router.patch('/:projetoId/funcionario/:funcionarioId/status', (0, autorizar_1.autorizar)('projetos', 'editar'), (0, validate_1.validate)(projeto_schema_1.atualizarStatusSchema), (0, asyncHandler_1.asyncHandler)(controller.atualizarStatus.bind(controller)));
/*
|--------------------------------------------------------------------------
| ATUALIZAR PROJETO
|--------------------------------------------------------------------------
*/
router.put('/:projetoId', (0, autorizar_1.autorizar)('projetos', 'editar'), (0, validate_1.validate)(projeto_schema_1.idParamSchema), (0, validate_1.validate)(projeto_schema_1.actualizarProjetoSchema), (0, asyncHandler_1.asyncHandler)(controller.actualizar.bind(controller)));
/*
|--------------------------------------------------------------------------
| ELIMINAR
|--------------------------------------------------------------------------
*/
router.delete('/:projetoId', (0, autorizar_1.autorizar)('projetos', 'eliminar'), (0, validate_1.validate)(projeto_schema_1.idParamSchema), (0, asyncHandler_1.asyncHandler)(controller.eliminar.bind(controller)));
exports.default = router;
