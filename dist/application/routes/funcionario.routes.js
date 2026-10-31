"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const funcionarios_controller_1 = require("../../interface/controller/funcionarios.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const autorizar_1 = require("../middleware/autorizar");
const router = (0, express_1.Router)();
const controller = new funcionarios_controller_1.FuncionarioController();
router.post('/login', (req, res) => controller.login(req, res));
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));
router.use(auth_middleware_1.autenticar);
router.get('/perfil', (req, res) => controller.getProfile(req, res));
router.get('/relatorio/pdf', (req, res) => controller.descarregarRelatorio(req, res));
router.post('/funcionarios', (0, autorizar_1.autorizar)('funcionarios', 'criar'), (req, res) => controller.createFuncionario(req, res));
router.get('/funcionarios', (0, autorizar_1.autorizar)('funcionarios', 'listar'), (req, res) => controller.listAllFuncionario(req, res));
// Obter detalhes de um funcionário por ID
router.get('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'listar'), (req, res) => controller.getFuncionarioById(req, res));
// Atualização total ou parcial de dados
router.put('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'editar'), (req, res) => controller.updateFuncionario(req, res));
router.patch('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'editar'), (req, res) => controller.updateFuncionario(req, res));
// Eliminar funcionário
router.delete('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'eliminar'), (req, res) => controller.deleteFuncionario(req, res));
exports.default = router;
