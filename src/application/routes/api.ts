import { Router } from 'express';

import { FuncionarioController } from '../../interface/controller/funcionarios.controller';

import { autenticar } from '../middleware/auth.middleware';

import { autorizar } from '../middleware/autorizar';

import tasksRouter from './tasks.routes';

import projetosRouter from './projeto.routes';

import * as departamentoController from '../../interface/controller/departamento.controller';

const router = Router();

const controller = new FuncionarioController();

// ==========================================
// ===== ROTAS PÚBLICAS =====================
// ==========================================
 
// Login
router.post(
  '/login',
  (req, res) => controller.login(req, res)
);

// Recuperação de senha
router.post(
  '/forgot-password',
  (req, res) => controller.forgotPassword(req, res)
);

// Redefinir senha
router.post(
  '/reset-password',
  (req, res) => controller.resetPassword(req, res)
);

// Criar conta / registro público
router.post(
  '/funcionarios',
  (req, res) => controller.createFuncionario(req, res)
);

// ==========================================
// ===== DEPARTAMENTOS PÚBLICOS =============
// ==========================================
// Usado no formulário de criação de conta.
// NÃO exige token.

router.get(
  '/departamentos/publicos',
  departamentoController.listarPublicos
);

// ==========================================
// ===== ROTAS PROTEGIDAS ===================
// ==========================================

router.use(autenticar);

// ==========================================
// PERFIL
// ==========================================

router.get(
  '/perfil',
  (req, res) => controller.getProfile(req, res)
);

// ==========================================
// FUNCIONÁRIOS
// ==========================================

router.get(
  '/funcionarios',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.listAllFuncionario(req, res)
);

router.get(
  '/funcionarios/:id',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.getFuncionarioById(req, res)
);

router.put(
  '/funcionarios/:id',
  autorizar('funcionarios', 'editar'),
  (req, res) => controller.updateFuncionario(req, res)
);

router.patch(
  '/funcionarios/:id',
  autorizar('funcionarios', 'editar'),
  (req, res) => controller.updateFuncionario(req, res)
);

router.delete(
  '/funcionarios/:id',
  autorizar('funcionarios', 'eliminar'),
  (req, res) => controller.deleteFuncionario(req, res)
);

// ==========================================
// TASKS
// ==========================================

router.use(
  '/tasks',
  tasksRouter
);

// ==========================================
// PROJETOS
// ==========================================

router.use(
  '/projetos',
  projetosRouter
);


// ==========================================
// EXPORTAÇÃO
// ==========================================

export default router;