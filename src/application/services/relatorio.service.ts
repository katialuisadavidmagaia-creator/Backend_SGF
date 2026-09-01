import { prisma } from '../../config/database';
import { NotFoundError } from '../../shared/errors/exceptions';
import { CriarRelatorioInput } from '../../../prisma/relatorio.schema';

export async function listarRelatorios() {
  return prisma.relatorio.findMany({
    include: { funcionario: { select: { id: true, name: true, email: true } } },
    orderBy: { criadoEm: 'desc' },
  });
}

export async function obterRelatorioPorId(id: number) {
  const relatorio = await prisma.relatorio.findUnique({
    where: { id },
    include: { funcionario: { select: { id: true, name: true, email: true } } },
  });
  if (!relatorio) throw new NotFoundError('Relatório');
  return relatorio;
}

export async function criarRelatorio(
  dados: CriarRelatorioInput,
  arquivo: { caminho: string; nomeOriginal: string }
) {
  const funcionario = await prisma.funcionario.findUnique({ where: { id: dados.funcionarioId } });
  if (!funcionario) throw new NotFoundError('Funcionário');

  return prisma.relatorio.create({
    data: {
      titulo: dados.titulo,
      descricao: dados.descricao,
      funcionarioId: dados.funcionarioId,
      caminhoArquivo: arquivo.caminho,
      nomeArquivo: arquivo.nomeOriginal,
      status: 'PENDENTE',
    },
  });
}

export async function eliminarRelatorio(id: number) {
  await obterRelatorioPorId(id);

  return prisma.relatorio.delete({ where: { id } });
}


export async function listarRelatoriosPorFuncionario(funcionarioId: number) {
  return prisma.relatorio.findMany({
    where: { funcionarioId },
    orderBy: { criadoEm: 'desc' },
  });
}

export async function listarRelatoriosPendentes() {
  return prisma.relatorio.findMany({
    where: { status: 'PENDENTE' },
    include: { funcionario: { select: { id: true, name: true, email: true } } },
    orderBy: { criadoEm: 'asc' },
  });
}

export async function aprovarRelatorio(id: number) {
  await obterRelatorioPorId(id); 

  return prisma.relatorio.update({
    where: { id },
    data: { status: 'APROVADO' },
  });
}

export async function rejeitarRelatorio(id: number) {
  await obterRelatorioPorId(id);

  return prisma.relatorio.update({
    where: { id },
    data: { status: 'REJEITADO' },
  });
}