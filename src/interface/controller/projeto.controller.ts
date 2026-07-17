import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ProjetoController {
  async criar(req: Request, res: Response) {
    try {
      const { nome, descricao, dataInicio, dataFim } = req.body;

      if (!nome) {
        return res.status(400).json({ sucesso: false, mensagem: 'Nome do projeto é obrigatório.' });
      }

      const projeto = await prisma.projeto.create({
        data: {
          nome,
          descricao,
          dataInicio: dataInicio ? new Date(dataInicio) : new Date(),
          dataFim: dataFim ? new Date(dataFim) : new Date(),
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

  // Atribuir funcionário tratando projetoId como String e funcionarioId como Number
  async atribuirFuncionario(req: Request, res: Response) {
    try {
      const { projetoId } = req.params;
      const { funcionarioId, status } = req.body;

      if (!funcionarioId) {
        return res.status(400).json({ sucesso: false, mensagem: 'funcionarioId é obrigatório.' });
      }

      // projetoId é mantido como String; funcionarioId é convertido para Number
      const pId = String(projetoId);
      const fId = Number(funcionarioId);
      const novoStatus = status ?? 'EM_ANDAMENTO';

      // 1. Procuramos se a associação já existe
      const existe = await prisma.projetoFuncionario.findFirst({
        where: {
          projetoId: pId,
          funcionarioId: fId,
        },
      });

      let atribuicao;

      if (existe) {
        // 2. Se existe, atualizamos
        await prisma.projetoFuncionario.updateMany({
          where: {
            projetoId: pId,
            funcionarioId: fId,
          },
          data: { status: novoStatus },
        });
        atribuicao = { projetoId: pId, funcionarioId: fId, status: novoStatus };
      } else {
        // 3. Se não existe, criamos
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

  // Atualizar status tratando projetoId como String e funcionarioId como Number
  async atualizarStatus(req: Request, res: Response) {
    try {
      const { projetoId, funcionarioId } = req.params;
      const { status } = req.body;

      if (!['EM_ANDAMENTO', 'CONCLUIDO'].includes(status)) {
        return res.status(400).json({ sucesso: false, mensagem: 'Status inválido.' });
      }

      // projetoId é mantido como String; funcionarioId é convertido para Number
      const pId = String(projetoId);
      const fId = Number(funcionarioId);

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
      const funcionarioId = req.params.funcionarioId
        ? Number(req.params.funcionarioId)
        : req.utilizador?.id;

      const atribuicoes = await prisma.projetoFuncionario.findMany({
        where: { funcionarioId: Number(funcionarioId) },
        include: { projeto: true },
      });

      const emAndamento = atribuicoes.filter((a) => a.projeto?.status === 'EM_ANDAMENTO');
      const concluidos = atribuicoes.filter((a) => a.projeto?.status === 'CONCLUIDO');

      return res.json({ sucesso: true, emAndamento, concluidos });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao listar projetos do funcionário.' });
    }
  }
}