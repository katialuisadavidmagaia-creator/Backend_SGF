import { prisma } from '../../config/database';
import { NotFoundError } from '../../shared/errors/exceptions';
import { StatusProjeto } from '@prisma/client';
import { CriarProjetoInput, ActualizarProjetoInput } from '../../../prisma/projeto.schema';

export async function listarProjetos() {
  return prisma.projeto.findMany({
    include: { funcionarios: { include: { funcionario: true } } },
    orderBy: { criadoEm: 'desc' },
  });
}

export async function obterProjetoPorId(id: number) {
  const projeto = await prisma.projeto.findUnique({
    where: { id },
    include: { funcionarios: { include: { funcionario: true } } },
  });
  if (!projeto) throw new NotFoundError('Projeto');
  return projeto;
}

export async function listarProjetosPorFuncionario(funcionarioId: number) {
  return prisma.projetoFuncionario.findMany({
    where: { funcionarioId },
    include: { projeto: true },
  });
}

export async function criarProjeto(dados: CriarProjetoInput) {
  const funcionarios = await prisma.funcionario.findMany({
    where: { id: { in: dados.funcionariosIds } },
  });
  if (funcionarios.length !== dados.funcionariosIds.length) {
    throw new NotFoundError('Um ou mais funcionários');
  }

  return prisma.projeto.create({
    data: {
      nome: dados.nome,
      descricao: dados.descricao,
      dataInicio: dados.dataInicio,
      dataFim: dados.dataFim,
      status: dados.status,
      funcionarios: {
        create: dados.funcionariosIds.map((funcionarioId) => ({ funcionarioId })),
      },
    },
    include: { funcionarios: { include: { funcionario: true } } },
  });
}

export async function atribuirFuncionario(projetoId: number, funcionarioId: number) {
  await obterProjetoPorId(projetoId);

  const funcionario = await prisma.funcionario.findUnique({ where: { id: funcionarioId } });
  if (!funcionario) throw new NotFoundError('Funcionário');

  return prisma.projetoFuncionario.upsert({
    where: { projetoId_funcionarioId: { projetoId, funcionarioId } },
    create: { projetoId, funcionarioId },
    update: {},
    include: { projeto: true, funcionario: true },
  });
}

export async function atualizarStatusFuncionario(
  projetoId: number,
  funcionarioId: number,
  status: StatusProjeto
) {
  const registo = await prisma.projetoFuncionario.findUnique({
    where: { projetoId_funcionarioId: { projetoId, funcionarioId } },
  });
  if (!registo) throw new NotFoundError('Atribuição de funcionário ao projeto');

  return prisma.projetoFuncionario.update({
    where: { projetoId_funcionarioId: { projetoId, funcionarioId } },
    data: { status },
  });
}

export async function actualizarProjeto(id: number, dados: ActualizarProjetoInput) {
  await obterProjetoPorId(id);

  return prisma.projeto.update({ where: { id }, data: dados });
}

export async function eliminarProjeto(id: number) {
  await obterProjetoPorId(id);

  await prisma.projetoFuncionario.deleteMany({ where: { projetoId: id } });
  return prisma.projeto.delete({ where: { id } });
}
export async function resumoProjetos() {
  const distribuicao = await prisma.projetoFuncionario.groupBy({
    by: ['status'],
    _count: { status: true },
  });
 
  const statusDistribuicao = distribuicao.map((d) => ({
    status: d.status,
    total: d._count.status,
  }));
 
  // 2) Progresso por funcionário/equipa
  const atribuicoes = await prisma.projetoFuncionario.findMany({
    select: {
      status: true,
      funcionario: { select: { id: true, name: true } },
    },
  });

  return {
    statusDistribuicao,
    atribuicoes,
  };
}