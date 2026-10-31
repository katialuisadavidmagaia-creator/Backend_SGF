"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarDepartamentos = listarDepartamentos;
exports.obterDepartamentoPorId = obterDepartamentoPorId;
exports.criarDepartamento = criarDepartamento;
exports.actualizarDepartamento = actualizarDepartamento;
exports.desativarDepartamento = desativarDepartamento;
const database_1 = require("../../config/database");
const exceptions_1 = require("../../shared/errors/exceptions");
const i18n_1 = require("../../config/i18n");
const SELECT_PADRAO = {
    id: true,
    nome: true,
    codigo: true,
    descricao: true,
    ativo: true,
    createdAt: true,
    responsavel: { select: { id: true, name: true } },
    _count: { select: { funcionarios: true } },
};
async function listarDepartamentos() {
    const departamentos = await database_1.prisma.departamento.findMany({
        select: SELECT_PADRAO,
        orderBy: { nome: 'asc' },
    });
    return departamentos.map((d) => ({
        ...d,
        responsavelNome: d.responsavel?.name ?? null,
        totalFuncionarios: d._count.funcionarios,
    }));
}
async function obterDepartamentoPorId(id) {
    const departamento = await database_1.prisma.departamento.findUnique({
        where: { id: Number(id) },
        select: SELECT_PADRAO,
    });
    if (!departamento) {
        throw new exceptions_1.NotFoundError((0, i18n_1.t)('department.notFound'));
    }
    return departamento;
}
async function criarDepartamento(dados) {
    console.log('Dados recebidos:', dados);
    const existente = await database_1.prisma.departamento.findFirst({
        where: {
            ativo: true,
            OR: [{ nome: dados.nome }, { codigo: dados.codigo }],
        },
    });
    console.log('Departamento existente encontrado:', existente);
    if (existente) {
        throw new exceptions_1.ConflictError((0, i18n_1.t)('department.alreadyExists'));
    }
    // Se existir um desativado com o mesmo nome/código, reativa-o em vez de criar duplicado
    const desativado = await database_1.prisma.departamento.findFirst({
        where: {
            ativo: false,
            OR: [{ nome: dados.nome }, { codigo: dados.codigo }],
        },
    });
    if (desativado) {
        return database_1.prisma.departamento.update({
            where: { id: desativado.id },
            data: { ...dados, ativo: true },
            select: SELECT_PADRAO,
        });
    }
    return database_1.prisma.departamento.create({ data: dados, select: SELECT_PADRAO });
}
async function actualizarDepartamento(id, dados) {
    await obterDepartamentoPorId(id);
    return database_1.prisma.departamento.update({
        where: { id: Number(id) },
        data: dados,
        select: SELECT_PADRAO,
    });
}
async function desativarDepartamento(id) {
    await obterDepartamentoPorId(id);
    return database_1.prisma.departamento.update({
        where: { id: Number(id) },
        data: { ativo: false },
        select: SELECT_PADRAO,
    });
}
