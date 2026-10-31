import { prisma } from '../../config/database';
import { NotFoundError } from '../../shared/errors/exceptions';
import { StatusProjeto } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import type {
  CriarProjetoInput,
  ActualizarProjetoInput,
} from '../schemas/projeto.schema';

const INCLUDE_PADRAO = {
  departamento: true,
  responsavel: true,
  funcionarios: {
    include: { funcionario: true },
  },
  relatorios: true,
} as const;


function mapearProjeto(projeto: any) {
  return {
    ...projeto,
    departamentoNome: projeto.departamento?.nome ?? null,
    responsavelNome: projeto.responsavel?.name ?? null,
  };
}



export async function listarProjetos() {
  const projetos = await prisma.projeto.findMany({
    include: INCLUDE_PADRAO,
    orderBy: { criadoEm: 'desc' },
  });

  return projetos.map(mapearProjeto);
}

export async function obterProjetoPorId(id: number) {
  const projeto = await prisma.projeto.findUnique({
    where: { id },
    include: INCLUDE_PADRAO,
  });

  if (!projeto) {
    throw new NotFoundError('Projeto');
  }

  return mapearProjeto(projeto);
}

export async function listarProjetosPorFuncionario(funcionarioId: number) {
  
  const projetos = await prisma.projeto.findMany({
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

export async function criarProjeto(dados: CriarProjetoInput) {
  const projeto = await prisma.projeto.create({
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

export async function atribuirFuncionario(projetoId: number, funcionarioId: number) {
  const projeto = await prisma.projeto.findUnique({ where: { id: projetoId } });
  if (!projeto) throw new NotFoundError('Projeto');

  const funcionario = await prisma.funcionario.findUnique({ where: { id: funcionarioId } });
  if (!funcionario) throw new NotFoundError('Funcionário');

  const existente = await prisma.projetoFuncionario.findFirst({
    where: { projetoId, funcionarioId },
  });
  if (existente) return existente;

  return prisma.projetoFuncionario.create({
    data: { projetoId, funcionarioId },
    include: { projeto: true, funcionario: true },
  });
}

export async function atualizarStatusFuncionario(
  projetoId: number,
  funcionarioId: number,
  status: StatusProjeto
) {
  const atribuicao = await prisma.projetoFuncionario.findFirst({
    where: { projetoId, funcionarioId },
  });
  if (!atribuicao) throw new NotFoundError('Atribuição de funcionário ao projeto');

  return prisma.projetoFuncionario.update({
    where: { id: atribuicao.id },
    data: { status },
    include: { projeto: true, funcionario: true },
  });
}

export async function actualizarProjeto(id: number, dados: ActualizarProjetoInput) {
  const projeto = await prisma.projeto.findUnique({ where: { id } });
  if (!projeto) throw new NotFoundError('Projeto');

  const atualizado = await prisma.projeto.update({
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

export async function eliminarProjeto(id: number) {
  const projeto = await prisma.projeto.findUnique({ where: { id } });
  if (!projeto) throw new NotFoundError('Projeto');

  await prisma.projetoFuncionario.deleteMany({ where: { projetoId: id } });

  await prisma.relatorio.updateMany({
    where: { projetoId: id },
    data: { projetoId: null },
  });

  return prisma.projeto.delete({ where: { id } });
}

export async function resumoProjetos() {
  const projetos = await prisma.projeto.findMany({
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

  const distribuicao = projetos.reduce((resultado: Record<string, number>, projeto) => {
    resultado[projeto.status] = (resultado[projeto.status] || 0) + 1;
    return resultado;
  }, {});

  const statusDistribuicao = Object.entries(distribuicao).map(([status, total]) => ({
    status,
    total,
  }));

  const totalProjetos = projetos.length;
  const projetosConcluidos = projetos.filter((p) => p.status === StatusProjeto.CONCLUIDO).length;
  const projetosEmAndamento = projetos.filter((p) => p.status === StatusProjeto.EM_ANDAMENTO).length;
  const projetosCancelados = projetos.filter((p) => p.status === StatusProjeto.CANCELADO).length;

  const progressoMedio =
    totalProjetos > 0
      ? Math.round(projetos.reduce((total, p) => total + p.progresso, 0) / totalProjetos)
      : 0;

  const atribuicoes = await prisma.projetoFuncionario.findMany({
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