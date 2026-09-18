import {
  Router,
  Request,
  Response,
  NextFunction,
} from 'express';
import express from 'express';
import multer from 'multer';

import {
  validate,
} from '../middleware/validate';

import {
  autorizar,
} from '../middleware/autorizar';

import {
  autenticar,
} from '../middleware/auth.middleware';

import {
  asyncHandler,
} from '../middleware/asyncHandler';

import {
  criarRelatorioSchema,
  gerarRelatorioSchema,
  idParamSchema,
} from '../schemas/relatorio.schema';

import * as relatorioController
  from '../../interface/controller/relatorio.controller';

import {
  meus,
  pendentes,
  aprovar,
  rejeitar,
} from '../../interface/controller/relatorio.controller';

/* =====================================================
   MULTER
===================================================== */

const upload = multer({
  dest: 'uploads/relatorios/',
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const permitidos = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (permitidos.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de ficheiro não permitido. Envie PDF, DOC ou DOCX.'));
    }
  },
});

const router = Router();

/* =====================================================
   FUNCIONÁRIO ID
===================================================== */

function injetarFuncionarioId(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  req.body.funcionarioId = (req as any).utilizador?.id;
  next();
}

/* =====================================================
   MEUS
===================================================== */

router.get(
  '/meus',
  autenticar,
  asyncHandler(meus)
);

/* =====================================================
   PENDENTES
===================================================== */

router.get(
  '/pendentes',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(pendentes)
);

/* =====================================================
   GERAR RELATÓRIO
===================================================== */

router.post(
  '/gerar',
  autenticar,
  autorizar('relatorios', 'criar'),
  validate(gerarRelatorioSchema),
  relatorioController.gerar
);

/* =====================================================
   UPLOAD DE RELATÓRIO
===================================================== */

router.post(
  '/',
  autenticar,
  autorizar('relatorios', 'criar'),
  upload.single('arquivo'), // <--- Campo 'arquivo' capturado pelo Multer
  injetarFuncionarioId,
  validate(criarRelatorioSchema),
  relatorioController.criar
);

/* =====================================================
   APROVAR
===================================================== */

router.patch(
  '/:id/aprovar',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(aprovar)
);

/* =====================================================
   REJEITAR
===================================================== */

router.patch(
  '/:id/rejeitar',
  autenticar,
  autorizar('relatorios', 'aprovar'),
  asyncHandler(rejeitar)
);

/* =====================================================
   PDF
===================================================== */

router.get(
  '/:id/pdf',
  autenticar,
  autorizar('relatorios', 'listar'),
  validate(idParamSchema),
  relatorioController.exportarPdf
);

/* =====================================================
   PREVIEW PDF
===================================================== */

router.get(
  '/:id/pdf/preview',
  autenticar,
  autorizar('relatorios', 'listar'),
  validate(idParamSchema),
  relatorioController.previewPdf
);

/* =====================================================
   WORD
===================================================== */

router.get(
  '/:id/word',
  autenticar,
  autorizar('relatorios', 'listar'),
  validate(idParamSchema),
  relatorioController.exportarWord
);

/* =====================================================
   LISTAR TODOS
===================================================== */

router.get(
  '/',
  autenticar,
  autorizar('relatorios', 'listar'),
  relatorioController.listar
);

/* =====================================================
   OBTER POR ID
===================================================== */

router.get(
  '/:id',
  autenticar,
  autorizar('relatorios', 'listar'),
  validate(idParamSchema),
  relatorioController.obterPorId
);

/* =====================================================
   ELIMINAR
===================================================== */

router.delete(
  '/:id',
  autenticar,
  autorizar('relatorios', 'eliminar'),
  validate(idParamSchema),
  relatorioController.eliminar
);

export default router;