import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

export class RelatorioController {
  // Funcionário anexa o próprio relatório
 // Funcionário anexa o próprio relatório
  async upload(req: Request, res: Response) {
    try {
      const funcionarioId = req.utilizador?.id;
      const { titulo, descricao, projetoId } = req.body; 
      const arquivo = req.file;

      if (!arquivo) {
        return res.status(400).json({ sucesso: false, mensagem: 'Arquivo é obrigatório.' });
      }

      if (!projetoId) {
        return res.status(400).json({ sucesso: false, mensagem: 'O projetoId é obrigatório para associar o relatório.' });
      }

      const conteudoEstruturado = `
        TÍTULO: ${titulo ?? 'Sem título'}
        DESCRIÇÃO: ${descricao ?? 'Sem descrição'}
        CAMINHO NO SERVIDOR: ${arquivo.path}
        NOME DO ARQUIVO: ${arquivo.originalname}
        ENVIADO POR (FUNCIONÁRIO ID): ${funcionarioId ?? 'Desconhecido'}
        ---
        Anexo enviado via upload do sistema SGF.
      `.trim();

      const relatorio = await prisma.relatorio.create({
        data: {
          projetoId: String(projetoId),
          conteudo: conteudoEstruturado,
        },
      });

      return res.status(201).json({ sucesso: true, relatorio });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao anexar relatório.' });
    }
  }

  // Sem :funcionarioId -> lista os relatórios do próprio utilizador logado
  // Com :funcionarioId -> RH/ADMIN a consultar relatórios de outro funcionário
  async listarPorFuncionario(req: Request, res: Response) {
    try {
      const funcionarioId = req.params.funcionarioId
        ? Number(req.params.funcionarioId)
        : req.utilizador?.id;

      if (!funcionarioId) {
        return res.status(400).json({ sucesso: false, mensagem: 'Funcionário não identificado.' });
      }

      // 1. Procuramos as atribuições deste funcionário nos projetos
      const atribuicoes = await prisma.projetoFuncionario.findMany({
        where: { funcionarioId: Number(funcionarioId) },
        select: { projetoId: true },
      });

      // Extraímos apenas os IDs dos projetos que pertencem a este funcionário
      const projetosIds = atribuicoes.map((a) => a.projetoId);

      // 2. Buscamos todos os relatórios que pertencem a estes projetos
      const relatorios = await prisma.relatorio.findMany({
        where: {
          projetoId: { in: projetosIds },
        },
        orderBy: { criadoEm: 'desc' },
      });

      return res.json({ sucesso: true, relatorios });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao listar relatórios.' });
    }
  }
async download(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      // Corrigido: Procurar pelo ID como String
      const relatorio = await prisma.relatorio.findUnique({ 
        where: { id: String(id) } 
      });

      if (!relatorio) {
        return res.status(404).json({ sucesso: false, mensagem: 'Relatório não encontrado.' });
      }

      // Definir cabeçalhos para forçar o download do conteúdo textual como ficheiro
      const nomeFicheiro = `relatorio-${relatorio.id}.txt`;
      
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${nomeFicheiro}"`);
      
      // Envia o conteúdo do relatório diretamente como o corpo do ficheiro
      return res.send(relatorio.conteudo);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao descarregar relatório.' });
    }
  }

  async eliminar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const idString = String(id);

      // Corrigido: Procurar pelo ID como String
      const relatorio = await prisma.relatorio.findUnique({ 
        where: { id: idString } 
      });

      if (!relatorio) {
        return res.status(404).json({ sucesso: false, mensagem: 'Relatório não encontrado.' });
      }

      // Corrigido: Eliminar o registo utilizando a String do ID
      await prisma.relatorio.delete({ 
        where: { id: idString } 
      });

      return res.json({ sucesso: true, mensagem: 'Relatório eliminado com sucesso.' });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao eliminar relatório.' });
    }
  }
}