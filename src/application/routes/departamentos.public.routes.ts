
import { Router } from 'express';

import * as departamentoController from '../../interface/controller/departamento.controller';

const router = Router();

// =====================================================
// ROTA PÚBLICA
// Usada durante a criação de conta
// =====================================================

router.get(
  '/',
  departamentoController.listarPublicos
);

export default router;

