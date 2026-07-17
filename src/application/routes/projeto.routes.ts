import { Router } from 'express';
import { ProjetoController } from '../../interface/controller/projeto.controller';
import { autenticar, autorizar } from '../middleware/auth.middleware';

const router = Router();
const controller = new ProjetoController();

router.use(autenticar);

router.post('/projetos', autorizar('projetos', 'criar'), controller.criar.bind(controller));
router.get('/projetos', autorizar('projetos', 'ver'), controller.listarTodos.bind(controller));
router.post('/projetos/:projetoId/atribuir', autorizar('projetos', 'editar'), controller.atribuirFuncionario.bind(controller));
router.put('/projetos/:projetoId/funcionario/:funcionarioId/status', autorizar('projetos', 'editar'), controller.atualizarStatus.bind(controller));
router.get('/projetos/meus', autorizar('projetos', 'ver'), controller.listarPorFuncionario.bind(controller));
router.get('/projetos/funcionario/:funcionarioId', autorizar('projetos', 'ver'), controller.listarPorFuncionario.bind(controller));

export default router;

// Adicionar no ficheiro principal (index.ts / app.ts):
//   import projetosRoutes from './interface/routes/projetos.routes';
//   app.use('/api', projetosRoutes);