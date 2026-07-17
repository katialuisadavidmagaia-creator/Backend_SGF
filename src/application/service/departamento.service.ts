import { prisma } from "../../config/database";

export class DepartamentoService {

  async listar() {
    return prisma.departamento.findMany({
      include: { _count: { select: { funcionarios: true } } }
    });
  }

  async criar(nome: string) {
    return prisma.departamento.create({ data: { nome } });
  }

  async atualizar(id: string, nome: string) {
    return prisma.departamento.update({ where: { id }, data: { nome } });
  }

  async remover(id: string) {
    return prisma.departamento.delete({ where: { id } });
  }

  async buscarPorId(id: string) {
    return prisma.departamento.findUnique({
      where: { id },
      include: { funcionarios: true }
    });
  }
}
