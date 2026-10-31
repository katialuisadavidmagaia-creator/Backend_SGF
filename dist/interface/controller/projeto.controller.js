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
exports.ProjetoController = void 0;
exports.resumo = resumo;
const projetoService = __importStar(require("../../application/services/projeto.service"));
const projeto_service_1 = require("../../application/services/projeto.service");
class ProjetoController {
    async criar(req, res) {
        const projeto = await projetoService.criarProjeto(req.body);
        res
            .status(201)
            .json(projeto);
    }
    async listarTodos(req, res) {
        const projetos = await projetoService.listarProjetos();
        res.json(projetos);
    }
    async obterPorId(req, res) {
        const projetoId = Number(req.params.projetoId);
        const projeto = await projetoService.obterProjetoPorId(projetoId);
        res.json(projeto);
    }
    async listarPorFuncionario(req, res) {
        const funcionarioId = req.params.funcionarioId
            ? Number(req.params.funcionarioId)
            : req
                .utilizador.id;
        const projetos = await projetoService
            .listarProjetosPorFuncionario(funcionarioId);
        res.json(projetos);
    }
    async atribuirFuncionario(req, res) {
        const projetoId = Number(req.params.projetoId);
        const funcionarioId = Number(req.body.funcionarioId);
        const resultado = await projetoService
            .atribuirFuncionario(projetoId, funcionarioId);
        res
            .status(201)
            .json(resultado);
    }
    async atualizarStatus(req, res) {
        const projetoId = Number(req.params.projetoId);
        const funcionarioId = Number(req.params.funcionarioId);
        const { status } = req.body;
        const resultado = await projetoService
            .atualizarStatusFuncionario(projetoId, funcionarioId, status);
        res.json(resultado);
    }
    async actualizar(req, res) {
        const projetoId = Number(req.params.projetoId);
        const projeto = await projetoService.actualizarProjeto(projetoId, req.body);
        res.json(projeto);
    }
    async eliminar(req, res) {
        const projetoId = Number(req.params.projetoId);
        await projetoService.eliminarProjeto(projetoId);
        res
            .status(204)
            .send();
    }
}
exports.ProjetoController = ProjetoController;
async function resumo(_req, res) {
    const dados = await (0, projeto_service_1.resumoProjetos)();
    res.json(dados);
}
