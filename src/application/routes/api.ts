import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios';
import authMiddleware from '../middleware/auth.middleware';

const router = Router();
const controller = new FuncionarioController();

router.post('/login', (req, res) => controller.login(req, res));
router.post('/forgot-password', (req, res) => controller.forgotPassword(req, res));
router.post('/reset-password', (req, res) => controller.resetPassword(req, res));
router.post('/funcionario', (req, res) => controller.createFuncionario(req, res));

router.use(authMiddleware('FUNCIONARIOS' as any, 'LER' as any));

router.get('/profile', (req, res) => controller.getProfile(req, res));
router.get('/', (req, res) => controller.listAllFuncionario(req, res));
router.put('/:id', (req, res) => controller.updateFuncionario(req, res));
router.delete('/:id', (req, res) => controller.deleteFuncionario(req, res));

export default router;