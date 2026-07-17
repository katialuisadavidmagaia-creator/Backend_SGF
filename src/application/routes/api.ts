import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios';
import { autenticar, autorizar } from '../middleware/auth.middleware';

const router = Router();
const controller = new FuncionarioController();

// --- Rotas públicas (sem token) ---
router.post('/auth/login', controller.login.bind(controller));
router.post('/auth/recuperar', controller.solicitarRecuperacao.bind(controller));
router.post('/auth/redefinir', controller.redefinirPassword.bind(controller));

// Permite criar conta diretamente da tela de registo/login sem Token JWT
router.post('/funcionarios', controller.createFuncionario.bind(controller));


// --- Rotas protegidas (exigem token JWT) ---
router.use(autenticar);

router.get('/funcionarios/perfil', controller.getProfile.bind(controller));

router.get('/funcionarios', autorizar('funcionarios', 'ver'), controller.listAllFuncionario.bind(controller));
router.get('/funcionarios/relatorio/pdf', autorizar('relatorios', 'ver'), controller.descarregarRelatorio.bind(controller));

router.get('/funcionarios/:id', autorizar('funcionarios', 'ver'), controller.getFuncionarioById.bind(controller));
router.put('/funcionarios/:id', autorizar('funcionarios', 'editar'), controller.updateFuncionario.bind(controller));
router.delete('/funcionarios/:id', autorizar('funcionarios', 'eliminar'), controller.deleteFuncionario.bind(controller));

export default router;