
import { Router } from 'express';
import multer from 'multer';
import { validate } from '../middleware/validate';
import { autorizar } from '../middleware/autorizar';
import { autenticar } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/asyncHandler';
import {criarRelatorioSchema,idParamSchema,} from '../../../prisma/relatorio.schema';

import * as relatorioController from '../../interface/controller/relatorio.controller';

import {
  meus,
  pendentes,
  aprovar,
  rejeitar,
} from '../../interface/controller/relatorio.controller';

const upload = multer({
  dest: 'uploads/relatorios/',
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const permitidos = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    cb(null, permitidos.includes(file.mimetype));
  },
});

const router = Router();



router.get(
  '/meus',
  autenticar,
  asyncHandler(meus)
);

router.get(
  '/pendentes',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(pendentes)
);

router.patch(
  '/:id/aprovar',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(aprovar)
);

router.patch(
  '/:id/rejeitar',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(rejeitar)
);



router.post(
  '/',
  autorizar('relatorios', 'criar'),
  upload.single('arquivo'),
  validate(criarRelatorioSchema),
  relatorioController.criar
);



router.get(
  '/',
  autorizar('relatorios', 'listar'),
  relatorioController.listar
);




router.get(
  '/:id',
  autorizar('relatorios', 'listar'),
  validate(idParamSchema),
  relatorioController.obterPorId
);



router.delete(
  '/:id',
  autorizar('relatorios', 'eliminar'),
  validate(idParamSchema),
  relatorioController.eliminar
);

export default router;
