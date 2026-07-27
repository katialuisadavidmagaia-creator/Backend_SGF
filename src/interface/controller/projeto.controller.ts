import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { FuncionarioService } from '../../../src/application/service/funcionarios';

declare global {
  namespace Express {
    interface Request {
      utilizador?: {
        id: number;
        [key: string]: any;
      };
    }
  }
}

const prisma = new PrismaClient();

const funcionarioService = new FuncionarioService();

export class FuncionarioController {
  async buscarPorId(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const funcionarioId = Number(id);

      if (isNaN(funcionarioId)) {
        return res.status(400).json({ sucesso: false, mensagem: 'ID inválido.' });
      }

      const funcionario = await funcionarioService.buscarPorId(funcionarioId);

      return res.json({ sucesso: true, funcionario });
    } catch (erro: any) {
      return res.status(404).json({ sucesso: false, mensagem: erro.message });
    }
  }
}

export class ProjetoController {
async criar(req: Request, res: Response) {
    try {
      const { nome, descricao, dataInicio, dataFim, status } = req.body;

      if (!nome) {
        return res.status(400).json({ sucesso: false, mensagem: 'Nome do projeto é obrigatório.' });
      }

      const projeto = await prisma.projeto.create({
        data: {
          nome,
          descricao,
          status: status ?? 'EM_ANDAMENTO', 
          dataInicio: dataInicio ? new Date(dataInicio) : new Date(),
          dataFim: dataFim ? new Date(dataFim) : undefined, 
        },
      });

      return res.status(201).json({ sucesso: true, projeto });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao criar projeto.' });
    }
  }

  async listarTodos(req: Request, res: Response) {
    try {
      const projetos = await prisma.projeto.findMany({
        include: {
          funcionarios: {
            include: { funcionario: { select: { id: true, nome: true } } },
          },
        },
        orderBy: { id: 'desc' },
      });

      return res.json({ sucesso: true, projetos });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao listar projetos.' });
    }
  }

  async atribuirFuncionario(req: Request, res: Response) {
    try {
      const { projetoId } = req.params;
      const { funcionarioId, status } = req.body;

      const pId = Number(projetoId);
      const fId = Number(funcionarioId);

      if (!funcionarioId || isNaN(fId) || isNaN(pId)) {
        return res.status(400).json({ 
          sucesso: false, 
          mensagem: 'projetoId e funcionarioId devem ser números válidos.' 
        });
      }

      const novoStatus = status ?? 'EM_ANDAMENTO';

      const existe = await prisma.projetoFuncionario.findFirst({
        where: { projetoId: pId, funcionarioId: fId },
      });

      let atribuicao;

      if (existe) {
        await prisma.projetoFuncionario.updateMany({
          where: { projetoId: pId, funcionarioId: fId },
          data: { status: novoStatus },
        });
        atribuicao = { projetoId: pId, funcionarioId: fId, status: novoStatus };
      } else {
        atribuicao = await prisma.projetoFuncionario.create({
          data: {
            projetoId: pId,
            funcionarioId: fId,
            status: novoStatus,
          },
        });
      }

      return res.status(201).json({ sucesso: true, atribuicao });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao atribuir funcionário ao projeto.' });
    }
  }

  async atualizarStatus(req: Request, res: Response) {
    try {
      const { projetoId, funcionarioId } = req.params;
      const { status } = req.body;

      if (!['EM_ANDAMENTO', 'CONCLUIDO'].includes(status)) {
        return res.status(400).json({ sucesso: false, mensagem: 'Status inválido.' });
      }

      const pId = Number(projetoId);
      const fId = Number(funcionarioId);

      if (isNaN(pId) || isNaN(fId)) {
        return res.status(400).json({ sucesso: false, mensagem: 'IDs inválidos.' });
      }

      const resultado = await prisma.projetoFuncionario.updateMany({
        where: {
          projetoId: pId,
          funcionarioId: fId,
        },
        data: { status },
      });

      if (resultado.count === 0) {
        return res.status(404).json({ sucesso: false, mensagem: 'Atribuição não encontrada.' });
      }

      return res.json({ 
        sucesso: true, 
        atribuicao: { projetoId: pId, funcionarioId: fId, status } 
      });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao atualizar status.' });
    }
  }

  async listarPorFuncionario(req: Request, res: Response) {
    try {
      const rawId = req.params.funcionarioId ?? req.utilizador?.id;
      const fId = Number(rawId);

      if (!rawId || isNaN(fId)) {
        return res.status(400).json({ 
          sucesso: false, 
          mensagem: 'ID do funcionário é obrigatório e deve ser um número válido.' 
        });
      }

      const atribuicoes = await prisma.projetoFuncionario.findMany({
        where: { funcionarioId: fId },
        include: { projeto: true },
      });

      const emAndamento = atribuicoes.filter((a) => a.status === 'EM_ANDAMENTO');
      const concluidos = atribuicoes.filter((a) => a.status === 'CONCLUIDO');

      return res.json({ sucesso: true, emAndamento, concluidos });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao listar projetos do funcionário.' });
    }
  }
}