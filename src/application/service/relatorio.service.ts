import { prisma } from '../../config/database';
import { NotFoundError } from '../../shared/exceptions';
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
  if (!relatorio) throw new NotFoundError('Relatório', id);
  return relatorio;
}

export async function criarRelatorio(
  dados: CriarRelatorioInput,
  arquivo: { caminho: string; nomeOriginal: string }
) {
  const funcionario = await prisma.funcionario.findUnique({ where: { id: dados.funcionarioId } });
  if (!funcionario) throw new NotFoundError('Funcionário', dados.funcionarioId);

  return prisma.relatorio.create({
    data: {
      titulo: dados.titulo,
      descricao: dados.descricao,
      funcionarioId: dados.funcionarioId,
      caminhoArquivo: arquivo.caminho,
      nomeArquivo: arquivo.nomeOriginal,
    },
  });
}

export async function eliminarRelatorio(id: number) {
  await obterRelatorioPorId(id);

  return prisma.relatorio.delete({ where: { id } });
}