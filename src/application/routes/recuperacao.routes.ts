import { Router } from 'express';
import { RecuperacaoController } from '../../interface/controller/recuperacao.controller';

const router = Router();
const controller = new RecuperacaoController();

router.post('/esqueci-senha', (req, res) => controller.solicitar(req, res));
router.post('/redefinir-senha', (req, res) => controller.redefinir(req, res));

export default router;