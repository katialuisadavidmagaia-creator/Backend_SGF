import { Router } from 'express';
import { FuncionarioController } from '../../interface/controller/funcionarios';
 import { autenticar} from '../middleware/auth.middleware'; 

const router = Router();
const controller = new FuncionarioController();

 router.get('/', autenticar, (req, res) => controller.getProfile(req, res));

export default router;