import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/database';
import { autorizar } from '../middleware/autorizar';
import { autenticar } from '../middleware/auth.middleware';
import * as relatorioController from '../../interface/controller/relatorio.controller';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'relatorios');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const nomeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '_');
    cb(null, `${nomeBase}-${timestamp}${ext}`);
  },
});

const TIPOS_PERMITIDOS = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
];

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
      return cb(
        new Error('Tipo de arquivo não permitido. Envie PDF, DOC, DOCX, imagem ou vídeo.')
      );
    }
    cb(null, true);
  },
});

const router = Router();

async function injetarFuncionarioId(req: Request, res: Response, next: NextFunction) {
  try {
    const funcionarioId = Number((req as any).utilizador?.id);

    if (!funcionarioId || Number.isNaN(funcionarioId)) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Token inválido ou sem identificação do funcionário',
      });
    }

    const funcionario = await prisma.funcionario.findUnique({
      where: { id: funcionarioId },
    });

    if (!funcionario) {
      return res.status(404).json({
        sucesso: false,
        mensagem: 'Registo de funcionário não encontrado',
      });
    }

    if (!req.body) req.body = {};
    req.body.funcionarioId = funcionario.id;
    next();
  } catch (err) {
    next(err);
  }
}

function tratarErroUpload(err: any, _req: Request, res: Response, next: NextFunction) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ sucesso: false, mensagem: `Erro no upload: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ sucesso: false, mensagem: err.message });
  }
  next();
}

router.post(
  '/',
  autenticar,
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('arquivo')(req, res, (err) => tratarErroUpload(err, req, res, next));
  },
  injetarFuncionarioId,
  relatorioController.criarRelatorio
);

router.get('/meus', autenticar, injetarFuncionarioId, relatorioController.meus);
router.get('/pendentes', autenticar, autorizar('relatorios', 'aprovar'), relatorioController.pendentes);
router.patch('/:id/aprovar', autenticar, autorizar('relatorios', 'aprovar'), relatorioController.aprovar);
router.patch('/:id/rejeitar', autenticar, autorizar('relatorios', 'aprovar'), relatorioController.rejeitar);
router.get('/', autenticar, autorizar('relatorios', 'ver'), relatorioController.listar);

export default router;