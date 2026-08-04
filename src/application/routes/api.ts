import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios';
import { autenticar, autorizar } from '../middleware/auth.middleware';

const router = Router();
const controller = new FuncionarioController();

// Rotas públicas — sem middleware
router.post('/login', (req, res) => controller.login(req, res));
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));
router.post('/funcionarios', (req, res) => controller.createFuncionario(req, res));


// A partir daqui exige token válido
router.use(autenticar);


router.get(
  '/profile',
  (req, res) => controller.getProfile(req, res)
);


router.get(
  '/',
  autorizar('funcionarios', 'listar'),
  (req, res) => controller.listAllFuncionario(req, res)
);



router.put(
  '/:id',
  autorizar('funcionarios', 'editar'),
  (req, res) => controller.updateFuncionario(req, res)
);



router.patch(
  '/:id',
  autorizar('funcionarios', 'editar'),
  (req, res) => controller.updateFuncionario(req, res)
);


router.delete(
  '/:id',
  autorizar('funcionarios', 'eliminar'),
  (req, res) => controller.deleteFuncionario(req, res)
);


export default router;