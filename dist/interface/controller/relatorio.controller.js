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
Object.defineProperty(exports, "__esModule", { value: true });
exports.eliminar = exports.exportarWord = exports.previewPdf = exports.exportarPdf = exports.rejeitar = exports.aprovar = exports.pendentes = exports.meus = exports.obterPorId = exports.listar = exports.criarRelatorio = void 0;
const asyncHandler_1 = require("../../application/middleware/asyncHandler");
const relatorioService = __importStar(require("../../application/services/relatorio.service"));
const database_1 = require("../../config/database");
/* =====================================================
   CRIAR RELATÓRIO (UPLOAD)
===================================================== */
exports.criarRelatorio = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { titulo, descricao, projetoId, funcionarioId } = req.body;
    const arquivo = req.file;
    if (!titulo?.trim()) {
        return res.status(400).json({
            mensagem: 'O título do relatório é obrigatório.',
        });
    }
    if (!funcionarioId) {
        return res.status(400).json({
            sucesso: false,
            mensagem: 'Funcionário não identificado.',
        });
    }
    const projetoIdNumero = projetoId ? Number(projetoId) : undefined;
    if (projetoIdNumero) {
        const projeto = await database_1.prisma.projeto.findUnique({
            where: { id: projetoIdNumero },
        });
        if (!projeto) {
            return res.status(404).json({
                mensagem: 'Projeto não encontrado.',
            });
        }
    }
    const novoRelatorio = await relatorioService.criarRelatorio({
        titulo: titulo.trim(),
        descricao: descricao?.trim(),
        funcionarioId: Number(funcionarioId),
    }, arquivo
        ? { caminho: arquivo.path, nomeOriginal: arquivo.originalname }
        : { caminho: '', nomeOriginal: '' });
    return res.status(201).json(novoRelatorio);
});
/* =====================================================
   LISTAR TODOS (ADMIN / RH)
===================================================== */
exports.listar = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const relatorios = await relatorioService.listarRelatorios();
    return res.json(relatorios);
});
/* =====================================================
   OBTER POR ID
===================================================== */
exports.obterPorId = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.obterRelatorioPorId(id);
    return res.json(relatorio);
});
/* =====================================================
   MEUS RELATÓRIOS (POR FUNCIONÁRIO)
===================================================== */
exports.meus = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    let funcionarioId = req.body.funcionarioId;
    if (!funcionarioId) {
        const usuarioId = req.utilizador?.id;
        if (usuarioId) {
            const funcionario = await database_1.prisma.funcionario.findFirst({
                where: { usuarioId: String(usuarioId) },
            });
            funcionarioId = funcionario?.id;
        }
    }
    if (!funcionarioId) {
        return res.status(404).json({
            sucesso: false,
            mensagem: 'Registo de funcionário não encontrado para este utilizador',
        });
    }
    const relatorios = await relatorioService.listarRelatoriosPorFuncionario(Number(funcionarioId));
    return res.json(relatorios);
});
/* =====================================================
   RELATÓRIOS PENDENTES
===================================================== */
exports.pendentes = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const relatorios = await relatorioService.listarRelatoriosPendentes();
    return res.json(relatorios);
});
/* =====================================================
   APROVAR
===================================================== */
exports.aprovar = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.aprovarRelatorio(id);
    return res.json(relatorio);
});
/* =====================================================
   REJEITAR
===================================================== */
exports.rejeitar = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.rejeitarRelatorio(id);
    return res.json(relatorio);
});
/* =====================================================
   EXPORTS PARA DOWNLOAD E PREVIEW
===================================================== */
exports.exportarPdf = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const arquivo = await relatorioService.obterCaminhoArquivo(id);
    res.download(arquivo.caminho, arquivo.nomeArquivo, (error) => {
        if (error) {
            console.error('Erro ao descarregar PDF:', error);
        }
    });
});
exports.previewPdf = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const arquivo = await relatorioService.obterCaminhoArquivo(id);
    res.setHeader('Content-Type', 'application/pdf');
    return res.sendFile(arquivo.caminho);
});
exports.exportarWord = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const caminho = await relatorioService.gerarWordParaRelatorio(id);
    res.download(caminho, `relatorio-${id}.docx`, (error) => {
        if (error) {
            console.error('Erro ao descarregar Word:', error);
        }
    });
});
exports.eliminar = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await relatorioService.eliminarRelatorio(id);
    return res.status(204).send();
});
