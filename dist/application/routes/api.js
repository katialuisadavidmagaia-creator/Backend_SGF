"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const funcionarios_controller_1 = require("../../interface/controller/funcionarios.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const autorizar_1 = require("../middleware/autorizar");
const tasks_routes_1 = __importDefault(require("./tasks.routes"));
const projeto_routes_1 = __importDefault(require("./projeto.routes"));
const departamentoController = __importStar(require("../../interface/controller/departamento.controller"));
const router = (0, express_1.Router)();
const controller = new funcionarios_controller_1.FuncionarioController();
// ==========================================
// ===== ROTAS PÚBLICAS =====================
// ==========================================
// Login
router.post('/login', (req, res) => controller.login(req, res));
// Recuperação de senha
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
// Redefinir senha
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));
// Criar conta / registro público
router.post('/funcionarios', (req, res) => controller.createFuncionario(req, res));
// ==========================================
// ===== DEPARTAMENTOS PÚBLICOS =============
// ==========================================
// Usado no formulário de criação de conta.
// NÃO exige token.
router.get('/departamentos/publicos', departamentoController.listarPublicos);
// ==========================================
// ===== ROTAS PROTEGIDAS ===================
// ==========================================
router.use(auth_middleware_1.autenticar);
// ==========================================
// PERFIL
// ==========================================
router.get('/perfil', (req, res) => controller.getProfile(req, res));
// ==========================================
// FUNCIONÁRIOS
// ==========================================
router.get('/funcionarios', (0, autorizar_1.autorizar)('funcionarios', 'listar'), (req, res) => controller.listAllFuncionario(req, res));
router.get('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'listar'), (req, res) => controller.getFuncionarioById(req, res));
router.put('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'editar'), (req, res) => controller.updateFuncionario(req, res));
router.patch('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'editar'), (req, res) => controller.updateFuncionario(req, res));
router.delete('/funcionarios/:id', (0, autorizar_1.autorizar)('funcionarios', 'eliminar'), (req, res) => controller.deleteFuncionario(req, res));
// ==========================================
// TASKS
// ==========================================
router.use('/tasks', tasks_routes_1.default);
// ==========================================
// PROJETOS
// ==========================================
router.use('/projetos', projeto_routes_1.default);
// ==========================================
// EXPORTAÇÃO
// ==========================================
exports.default = router;
