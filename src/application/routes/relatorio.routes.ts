import { Router } from 'express';
import multer from 'multer';
import { validate } from '../middleware/validate';
import { autorizar } from '../middleware/autorizar';
import { criarRelatorioSchema, idParamSchema } from '../../../prisma/relatorio.schema';
import * as relatorioController from '../../interface/controller/relatorio.controller';

const upload = multer({
  dest: 'uploads/relatorios/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const permitidos = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    cb(null, permitidos.includes(file.mimetype));
  },
});

const router = Router();

router.get('/', autorizar('relatorios', 'listar'), relatorioController.listar);

router.get(
  '/:id',
  autorizar('relatorios', 'listar'),
  validate(idParamSchema, 'params'),
  relatorioController.obterPorId
);

router.post(
  '/',
  autorizar('relatorios', 'criar'),
  upload.single('arquivo'),
  validate(criarRelatorioSchema),
  relatorioController.criar
);

router.delete(
  '/:id',
  autorizar('relatorios', 'eliminar'),
  validate(idParamSchema, 'params'),
  relatorioController.eliminar
);

export default router;