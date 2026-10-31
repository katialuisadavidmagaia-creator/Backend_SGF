"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const database_1 = require("../../config/database");
const autorizar_1 = require("../middleware/autorizar");
const auth_middleware_1 = require("../middleware/auth.middleware");
const relatorioController = __importStar(require("../../interface/controller/relatorio.controller"));
const UPLOAD_DIR = path_1.default.join(process.cwd(), 'uploads', 'relatorios');
if (!fs_1.default.existsSync(UPLOAD_DIR)) {
    fs_1.default.mkdirSync(UPLOAD_DIR, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
        const timestamp = Date.now();
        const ext = path_1.default.extname(file.originalname);
        const nomeBase = path_1.default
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
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
            return cb(new Error('Tipo de arquivo não permitido. Envie PDF, DOC, DOCX, imagem ou vídeo.'));
        }
        cb(null, true);
    },
});
const router = (0, express_1.Router)();
async function injetarFuncionarioId(req, res, next) {
    try {
        const funcionarioId = Number(req.utilizador?.id);
        if (!funcionarioId || Number.isNaN(funcionarioId)) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Token inválido ou sem identificação do funcionário',
            });
        }
        const funcionario = await database_1.prisma.funcionario.findUnique({
            where: { id: funcionarioId },
        });
        if (!funcionario) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Registo de funcionário não encontrado',
            });
        }
        if (!req.body)
            req.body = {};
        req.body.funcionarioId = funcionario.id;
        next();
    }
    catch (err) {
        next(err);
    }
}
function tratarErroUpload(err, _req, res, next) {
    if (err instanceof multer_1.default.MulterError) {
        return res.status(400).json({ sucesso: false, mensagem: `Erro no upload: ${err.message}` });
    }
    if (err) {
        return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
    next();
}
router.post('/', auth_middleware_1.autenticar, (req, res, next) => {
    upload.single('arquivo')(req, res, (err) => tratarErroUpload(err, req, res, next));
}, injetarFuncionarioId, relatorioController.criarRelatorio);
router.get('/meus', auth_middleware_1.autenticar, injetarFuncionarioId, relatorioController.meus);
router.get('/pendentes', auth_middleware_1.autenticar, (0, autorizar_1.autorizar)('relatorios', 'aprovar'), relatorioController.pendentes);
router.patch('/:id/aprovar', auth_middleware_1.autenticar, (0, autorizar_1.autorizar)('relatorios', 'aprovar'), relatorioController.aprovar);
router.patch('/:id/rejeitar', auth_middleware_1.autenticar, (0, autorizar_1.autorizar)('relatorios', 'aprovar'), relatorioController.rejeitar);
router.get('/', auth_middleware_1.autenticar, (0, autorizar_1.autorizar)('relatorios', 'ver'), relatorioController.listar);
exports.default = router;
