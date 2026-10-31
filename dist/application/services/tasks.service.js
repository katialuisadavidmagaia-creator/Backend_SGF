"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tasksService = void 0;
const database_1 = require("../../config/database");
const client_1 = require("@prisma/client");
exports.tasksService = {
    async listar() {
        return database_1.prisma.task.findMany({
            include: {
                projeto: true,
                responsavel: true,
            },
            orderBy: {
                id: 'desc',
            },
        });
    },
    async obterPorId(id) {
        return database_1.prisma.task.findUnique({
            where: { id },
            include: {
                projeto: true,
                responsavel: true,
            },
        });
    },
    async listarPorFuncionario(usuarioId) {
        const funcionario = await database_1.prisma.funcionario.findFirst({
            where: { usuarioId },
        });
        if (!funcionario)
            return [];
        return database_1.prisma.task.findMany({
            where: { responsavelId: funcionario.id },
            include: {
                projeto: true,
                responsavel: true,
            },
            orderBy: { id: 'desc' },
        });
    },
    async criar(dados) {
        return database_1.prisma.task.create({
            data: {
                titulo: dados.titulo,
                descricao: dados.descricao ?? null,
                estado: dados.estado ?? client_1.EstadoTask.PENDENTE,
                prioridade: dados.prioridade ?? client_1.PrioridadeTask.MEDIA,
                dataInicio: dados.dataInicio ? new Date(dados.dataInicio) : null,
                prazo: dados.prazo ? new Date(dados.prazo) : null,
                projetoId: dados.projetoId ?? null,
                responsavelId: dados.responsavelId ?? null,
            },
            include: {
                projeto: true,
                responsavel: true,
            },
        });
    },
    async actualizar(id, dados) {
        const dataFormatted = {};
        if (dados.titulo !== undefined)
            dataFormatted.titulo = dados.titulo;
        if (dados.descricao !== undefined)
            dataFormatted.descricao = dados.descricao;
        if (dados.estado !== undefined)
            dataFormatted.estado = dados.estado;
        if (dados.prioridade !== undefined)
            dataFormatted.prioridade = dados.prioridade;
        if (dados.projetoId !== undefined)
            dataFormatted.projetoId = dados.projetoId;
        if (dados.responsavelId !== undefined)
            dataFormatted.responsavelId = dados.responsavelId;
        if (dados.dataInicio !== undefined) {
            dataFormatted.dataInicio = dados.dataInicio ? new Date(dados.dataInicio) : null;
        }
        if (dados.prazo !== undefined) {
            dataFormatted.prazo = dados.prazo ? new Date(dados.prazo) : null;
        }
        return database_1.prisma.task.update({
            where: { id },
            data: dataFormatted,
            include: {
                projeto: true,
                responsavel: true,
            },
        });
    },
    async eliminar(id) {
        return database_1.prisma.task.delete({
            where: { id },
        });
    },
};
