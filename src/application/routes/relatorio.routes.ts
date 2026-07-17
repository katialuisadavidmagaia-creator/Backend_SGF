import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { RelatorioController } from '../../interface/controller/relatorio.controller';
import { autenticar, autorizar } from '../middleware/auth.middleware';

const router = Router();
const controller = new RelatorioController();

const pastaDestino = path.resolve('uploads/relatorios');
if (!fs.existsSync(pastaDestino)) {
  fs.mkdirSync(pastaDestino, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pastaDestino),
  filename: (req, file, cb) => {
    const nomeUnico = `${Date.now()}-${file.originalname}`;
    cb(null, nomeUnico);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const tiposPermitidos = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (tiposPermitidos.includes(ext)) cb(null, true);
    else cb(new Error('Tipo de ficheiro não permitido. Use PDF ou Word.'));
  },
});

router.use(autenticar);

router.post(
  '/relatorios',
  autorizar('relatorios', 'criar'),
  upload.single('arquivo'),
  controller.upload.bind(controller)
);
router.get('/relatorios/meus', autorizar('relatorios', 'ver'), controller.listarPorFuncionario.bind(controller));
router.get('/relatorios/funcionario/:funcionarioId', autorizar('relatorios', 'ver'), controller.listarPorFuncionario.bind(controller));
router.get('/relatorios/:id/download', autorizar('relatorios', 'ver'), controller.download.bind(controller));
router.delete('/relatorios/:id', autorizar('relatorios', 'eliminar'), controller.eliminar.bind(controller));

export default router;

// Adicionar no ficheiro principal (index.ts / app.ts):
//   import relatoriosRoutes from './interface/routes/relatorios.routes';
//   app.use('/api', relatoriosRoutes);
//
// Instalar dependências:
//   npm install multer
//   npm install --save-dev @types/multer
//
// Adicionar ao .gitignore:
//   uploads/