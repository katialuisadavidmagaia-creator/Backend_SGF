import { Router } from 'express';
import { DepartamentoController } from '../../interface/controller/departamento.controller';
import { autenticar, autorizar } from '../middleware/auth.middleware'; 

const router = Router();
const controller = new DepartamentoController();

router.use(autenticar);

router.get('/', autorizar('departamentos', 'ver'), controller.listar.bind(controller));
router.get('/:id', autorizar('departamentos', 'ver'), controller.buscarPorId.bind(controller));
router.post('/', autorizar('departamentos', 'criar'), controller.criar.bind(controller));
router.put('/:id', autorizar('departamentos', 'editar'), controller.atualizar.bind(controller));
router.delete('/:id', autorizar('departamentos', 'eliminar'), controller.remover.bind(controller));

export default router;