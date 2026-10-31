import { Router } from 'express';
import { tasksController } from '../../interface/controller/tasks.controller';
import { autenticar } from '../middleware/auth.middleware';

const tasksRouter = Router();

// Adicionar autenticar a todas as rotas
tasksRouter.use(autenticar);

tasksRouter.get('/minhas', tasksController.listarMinhas); 
tasksRouter.get('/', tasksController.listar);
tasksRouter.get('/:id', tasksController.obterPorId);
tasksRouter.post('/', tasksController.criar);
tasksRouter.put('/:id', tasksController.actualizar);
tasksRouter.delete('/:id', tasksController.eliminar);

export default tasksRouter;