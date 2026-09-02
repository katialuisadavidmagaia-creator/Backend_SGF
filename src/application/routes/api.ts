import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios.controller';
import { autenticar } from '../middleware/auth.middleware';
import { autorizar } from '../middleware/autorizar';

const router = Router();
const controller = new FuncionarioController();

// ===== Rotas PÚBLICAS (sem token) =====
router.post('/login', (req, res) => controller.login(req, res));
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));

// Criar conta / registro público de funcionário
router.post('/funcionarios', (req, res) => controller.createFuncionario(req, res));

// ===== A partir daqui, exige autenticação =====
router.use(autenticar);

router.get('/perfil', (req, res) => controller.getProfile(req, res));

// Listar todos os funcionários (Usado pelo RH e Admin no Frontend)
router.get(
  '/funcionarios',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.listAllFuncionario(req, res)
);

// Atualização total/parcial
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

// Eliminar funcionário
router.delete(
  '/funcionarios/:id',
  autorizar('funcionarios', 'eliminar'),
  (req, res) => controller.deleteFuncionario(req, res)
);

router.get('/funcionarios/:id',autorizar('funcionarios','listar'),(req,res)=>controller.getFuncionarioById(req,res));
export default router;