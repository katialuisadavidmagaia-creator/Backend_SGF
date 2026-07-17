import { prisma } from "../../config/database";

export class ProjetoService {
  async listar() {
    return prisma.projeto.findMany({
      include: { funcionarios: { include: { funcionario: true } } }
    });
  }

  async buscarPorId(id: string) {
    return prisma.projeto.findUnique({
      where: { id },
      include: { funcionarios: { include: { funcionario: true } }, relatorio: true }
    });
  }

  async criar(dados: {
    nome: string;
    descricao?: string;
    dataInicio: Date;
    funcionariosIds: number[];
  }) {
    return prisma.projeto.create({
      data: {
        nome: dados.nome,
        descricao: dados.descricao,
        dataInicio: dados.dataInicio,
        funcionarios: {
          create: dados.funcionariosIds.map(id => ({ funcionarioId: id }))
        }
      }
    });
  }

  async concluir(id: string) {
    return prisma.projeto.update({
      where: { id },
      data: { status: 'CONCLUIDO', dataFim: new Date() }
    });
  }

  async adicionarFuncionario(projetoId: string, funcionarioId: number) {
    return prisma.projetoFuncionario.create({ data: { projetoId, funcionarioId } });
  }

  async removerFuncionario(projetoId: string, funcionarioId: number) {
    return prisma.projetoFuncionario.delete({
      where: { funcionarioId_projetoId: { funcionarioId, projetoId } }
    });
  }
}
