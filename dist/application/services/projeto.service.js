"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarProjetos = listarProjetos;
exports.obterProjetoPorId = obterProjetoPorId;
exports.listarProjetosPorFuncionario = listarProjetosPorFuncionario;
exports.criarProjeto = criarProjeto;
exports.atribuirFuncionario = atribuirFuncionario;
exports.atualizarStatusFuncionario = atualizarStatusFuncionario;
exports.actualizarProjeto = actualizarProjeto;
exports.eliminarProjeto = eliminarProjeto;
exports.resumoProjetos = resumoProjetos;
const database_1 = require("../../config/database");
const exceptions_1 = require("../../shared/errors/exceptions");
const client_1 = require("@prisma/client");
const INCLUDE_PADRAO = {
    departamento: true,
    responsavel: true,
    funcionarios: {
        include: { funcionario: true },
    },
    relatorios: true,
};
function mapearProjeto(projeto) {
    return {
        ...projeto,
        departamentoNome: projeto.departamento?.nome ?? null,
        responsavelNome: projeto.responsavel?.name ?? null,
    };
}
async function listarProjetos() {
    const projetos = await database_1.prisma.projeto.findMany({
        include: INCLUDE_PADRAO,
        orderBy: { criadoEm: 'desc' },
    });
    return projetos.map(mapearProjeto);
}
async function obterProjetoPorId(id) {
    const projeto = await database_1.prisma.projeto.findUnique({
        where: { id },
        include: INCLUDE_PADRAO,
    });
    if (!projeto) {
        throw new exceptions_1.NotFoundError('Projeto');
    }
    return mapearProjeto(projeto);
}
async function listarProjetosPorFuncionario(funcionarioId) {
    const projetos = await database_1.prisma.projeto.findMany({
        where: {
            OR: [
                { responsavelId: funcionarioId },
                { funcionarios: { some: { funcionarioId } } },
            ],
        },
        include: INCLUDE_PADRAO,
        orderBy: { criadoEm: 'desc' },
    });
    // Devolve o formato "flat" que o frontend espera (Projeto[], não
    // ProjetoFuncionario[]), e mapeia "status" (nome do campo no schema
    // Prisma) para "estado" (nome que o frontend usa).
    return projetos.map((projeto) => ({
        ...mapearProjeto(projeto),
        estado: projeto.status,
    }));
}
async function criarProjeto(dados) {
    const projeto = await database_1.prisma.projeto.create({
        data: {
            nome: dados.nome,
            descricao: dados.descricao,
            dataInicio: dados.dataInicio,
            dataFim: dados.dataFim,
            status: dados.status,
            departamentoId: dados.departamentoId,
            responsavelId: dados.responsavelId ?? null,
        },
        include: INCLUDE_PADRAO,
    });
    return mapearProjeto(projeto);
}
async function atribuirFuncionario(projetoId, funcionarioId) {
    const projeto = await database_1.prisma.projeto.findUnique({ where: { id: projetoId } });
    if (!projeto)
        throw new exceptions_1.NotFoundError('Projeto');
    const funcionario = await database_1.prisma.funcionario.findUnique({ where: { id: funcionarioId } });
    if (!funcionario)
        throw new exceptions_1.NotFoundError('Funcionário');
    const existente = await database_1.prisma.projetoFuncionario.findFirst({
        where: { projetoId, funcionarioId },
    });
    if (existente)
        return existente;
    return database_1.prisma.projetoFuncionario.create({
        data: { projetoId, funcionarioId },
        include: { projeto: true, funcionario: true },
    });
}
async function atualizarStatusFuncionario(projetoId, funcionarioId, status) {
    const atribuicao = await database_1.prisma.projetoFuncionario.findFirst({
        where: { projetoId, funcionarioId },
    });
    if (!atribuicao)
        throw new exceptions_1.NotFoundError('Atribuição de funcionário ao projeto');
    return database_1.prisma.projetoFuncionario.update({
        where: { id: atribuicao.id },
        data: { status },
        include: { projeto: true, funcionario: true },
    });
}
async function actualizarProjeto(id, dados) {
    const projeto = await database_1.prisma.projeto.findUnique({ where: { id } });
    if (!projeto)
        throw new exceptions_1.NotFoundError('Projeto');
    const atualizado = await database_1.prisma.projeto.update({
        where: { id },
        data: {
            ...(dados.nome !== undefined && { nome: dados.nome }),
            ...(dados.descricao !== undefined && { descricao: dados.descricao }),
            ...(dados.status !== undefined && { status: dados.status }),
            ...(dados.dataInicio !== undefined && { dataInicio: dados.dataInicio }),
            ...(dados.dataFim !== undefined && { dataFim: dados.dataFim }),
            ...(dados.departamentoId !== undefined && { departamentoId: dados.departamentoId }),
            ...(dados.responsavelId !== undefined && { responsavelId: dados.responsavelId }),
        },
        include: INCLUDE_PADRAO,
    });
    return mapearProjeto(atualizado);
}
async function eliminarProjeto(id) {
    const projeto = await database_1.prisma.projeto.findUnique({ where: { id } });
    if (!projeto)
        throw new exceptions_1.NotFoundError('Projeto');
    await database_1.prisma.projetoFuncionario.deleteMany({ where: { projetoId: id } });
    await database_1.prisma.relatorio.updateMany({
        where: { projetoId: id },
        data: { projetoId: null },
    });
    return database_1.prisma.projeto.delete({ where: { id } });
}
async function resumoProjetos() {
    const projetos = await database_1.prisma.projeto.findMany({
        select: {
            id: true,
            nome: true,
            descricao: true,
            status: true,
            progresso: true,
            dataInicio: true,
            dataFim: true,
            criadoEm: true,
        },
        orderBy: { criadoEm: 'desc' },
    });
    const distribuicao = projetos.reduce((resultado, projeto) => {
        resultado[projeto.status] = (resultado[projeto.status] || 0) + 1;
        return resultado;
    }, {});
    const statusDistribuicao = Object.entries(distribuicao).map(([status, total]) => ({
        status,
        total,
    }));
    const totalProjetos = projetos.length;
    const projetosConcluidos = projetos.filter((p) => p.status === client_1.StatusProjeto.CONCLUIDO).length;
    const projetosEmAndamento = projetos.filter((p) => p.status === client_1.StatusProjeto.EM_ANDAMENTO).length;
    const projetosCancelados = projetos.filter((p) => p.status === client_1.StatusProjeto.CANCELADO).length;
    const progressoMedio = totalProjetos > 0
        ? Math.round(projetos.reduce((total, p) => total + p.progresso, 0) / totalProjetos)
        : 0;
    const atribuicoes = await database_1.prisma.projetoFuncionario.findMany({
        select: {
            id: true,
            projetoId: true,
            funcionarioId: true,
            status: true,
            atribuidoEm: true,
            funcionario: { select: { id: true, name: true } },
            projeto: { select: { id: true, nome: true } },
        },
        orderBy: { atribuidoEm: 'desc' },
    });
    return {
        totalProjetos,
        projetosConcluidos,
        projetosEmAndamento,
        projetosCancelados,
        progressoMedio,
        distribuicao,
        statusDistribuicao,
        projetos,
        atribuicoes,
    };
}
