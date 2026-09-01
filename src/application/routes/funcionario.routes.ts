import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios.controller';
import { autenticar } from '../middleware/auth.middleware';
import { autorizar } from '../middleware/autorizar';

const router = Router();
const controller = new FuncionarioController();


router.post('/login', (req, res) => controller.login(req, res));
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));

router.use(autenticar);

router.get('/perfil', (req, res) => controller.getProfile(req, res));
router.get('/relatorio/pdf', (req, res) => controller.descarregarRelatorio(req, res));

router.post(
  '/funcionarios',
  autorizar('funcionarios', 'criar'),
  (req, res) => controller.createFuncionario(req, res)
);

router.get(
  '/funcionarios',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.listAllFuncionario(req, res)
);

// Obter detalhes de um funcionário por ID
router.get(
  '/funcionarios/:id',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.getFuncionarioById(req, res)
);

// Atualização total ou parcial de dados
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

export default router;