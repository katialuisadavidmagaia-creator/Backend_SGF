import { Router } from 'express';
import { tasksController } from '../../interface/controller/tasks.controller';

const tasksRouter = Router();

tasksRouter.get('/', tasksController.listar);
tasksRouter.get('/:id', tasksController.obterPorId);
tasksRouter.post('/', tasksController.criar);
tasksRouter.put('/:id', tasksController.actualizar);
tasksRouter.delete('/:id', tasksController.eliminar);

export default tasksRouter;