import { prisma } from '../database/prisma';
import { Utilizador } from '../../domain/entities/Utilizador';
import { IUtilizadorRepository } from '../../domain/entities/repositories/interfaces/iUtilizadorRepository';
import { Role } from '../../shared/constants/roles';

export class PrismaUtilizadorRepository implements IUtilizadorRepository {
  async buscarPorEmail(email: string): Promise<Utilizador | null> {
    const registo = await prisma.utilizador.findUnique({ where: { email } });
    if (!registo) return null;
    return this.paraDominio(registo);
  }

  async buscarPorId(id: string): Promise<Utilizador | null> {
    const registo = await prisma.utilizador.findUnique({ where: { id } });
    if (!registo) return null;
    return this.paraDominio(registo);
  }

  async criar(dados: { nome: string; email: string; senha: string; role: string }): Promise<Utilizador> {
    const registo = await prisma.utilizador.create({
      data: {
        nome: dados.nome,
        email: dados.email,
        senha: dados.senha,
        role: dados.role as Role,
        ativo: true,
      },
    });
    return this.paraDominio(registo);
  }

  async atualizarSenha(id: string, novaSenhaHash: string): Promise<void> {
    await prisma.utilizador.update({
      where: { id },
      data: { senha: novaSenhaHash },
    });
  }

  async salvarTokenRecuperacao(id: string, token: string, expiraEm: Date): Promise<void> {
    await prisma.utilizador.update({
      where: { id },
      data: {
        tokenRecuperacao: token,
        tokenExpiraEm: expiraEm,
        tokenUsado: false,
      },
    });
  }

  async buscarPorTokenRecuperacao(token: string): Promise<Utilizador | null> {
    const registo = await prisma.utilizador.findFirst({
      where: { tokenRecuperacao: token, tokenUsado: false },
    });
    if (!registo) return null;
    return this.paraDominio(registo);
  }

  async marcarTokenComoUsado(id: string): Promise<void> {
    await prisma.utilizador.update({
      where: { id },
      data: { tokenUsado: true },
    });
  }

  private paraDominio(registo: any): Utilizador {
    return Utilizador.criar({
      id: registo.id,
      nome: registo.nome,
      email: registo.email,
      senha: registo.senha,
      role: registo.role,
      ativo: registo.ativo,
      criadoEm: registo.criadoEm,
      atualizadoEm: registo.atualizadoEm,
    });
  }
}