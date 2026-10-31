import { Request, Response } from 'express';
import { asyncHandler } from '../../application/middleware/asyncHandler';
import * as relatorioService from '../../application/services/relatorio.service';
import { prisma } from '../../config/database';
import { Role } from '../../shared/constants/roles';

export interface RequestAutenticado extends Request {
  utilizador?: {
    id: string;
    email: string;
    role: Role;
  };
}

/* =====================================================
   CRIAR RELATÓRIO (UPLOAD)
===================================================== */
export const criarRelatorio = asyncHandler(
  async (req: Request, res: Response) => {
    const { titulo, descricao, projetoId, funcionarioId } = req.body;
    const arquivo = req.file;

    if (!titulo?.trim()) {
      return res.status(400).json({
        mensagem: 'O título do relatório é obrigatório.',
      });
    }

    if (!funcionarioId) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Funcionário não identificado.',
      });
    }

    const projetoIdNumero = projetoId ? Number(projetoId) : undefined;

    if (projetoIdNumero) {
      const projeto = await prisma.projeto.findUnique({
        where: { id: projetoIdNumero },
      });

      if (!projeto) {
        return res.status(404).json({
          mensagem: 'Projeto não encontrado.',
        });
      }
    }

    const novoRelatorio = await relatorioService.criarRelatorio(
      {
        titulo: titulo.trim(),
        descricao: descricao?.trim(),
        funcionarioId: Number(funcionarioId),
      },
      arquivo
        ? { caminho: arquivo.path, nomeOriginal: arquivo.originalname }
        : { caminho: '', nomeOriginal: '' }
    );

    return res.status(201).json(novoRelatorio);
  }
);

/* =====================================================
   LISTAR TODOS (ADMIN / RH)
===================================================== */
export const listar = asyncHandler(
  async (_req: Request, res: Response) => {
    const relatorios = await relatorioService.listarRelatorios();
    return res.json(relatorios);
  }
);

/* =====================================================
   OBTER POR ID
===================================================== */
export const obterPorId = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.obterRelatorioPorId(id);
    return res.json(relatorio);
  }
);

/* =====================================================
   MEUS RELATÓRIOS (POR FUNCIONÁRIO)
===================================================== */
export const meus = asyncHandler(
  async (req: Request, res: Response) => {
    let funcionarioId = req.body.funcionarioId;

    if (!funcionarioId) {
      const usuarioId = (req as any).utilizador?.id;
      if (usuarioId) {
        const funcionario = await prisma.funcionario.findFirst({
          where: { usuarioId: String(usuarioId) },
        });
        funcionarioId = funcionario?.id;
      }
    }

    if (!funcionarioId) {
      return res.status(404).json({
        sucesso: false,
        mensagem: 'Registo de funcionário não encontrado para este utilizador',
      });
    }

    const relatorios = await relatorioService.listarRelatoriosPorFuncionario(Number(funcionarioId));
    return res.json(relatorios);
  }
);

/* =====================================================
   RELATÓRIOS PENDENTES
===================================================== */
export const pendentes = asyncHandler(
  async (_req: Request, res: Response) => {
    const relatorios = await relatorioService.listarRelatoriosPendentes();
    return res.json(relatorios);
  }
);

/* =====================================================
   APROVAR
===================================================== */
export const aprovar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.aprovarRelatorio(id);
    return res.json(relatorio);
  }
);

/* =====================================================
   REJEITAR
===================================================== */
export const rejeitar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.rejeitarRelatorio(id);
    return res.json(relatorio);
  }
);

/* =====================================================
   EXPORTS PARA DOWNLOAD E PREVIEW
===================================================== */
export const exportarPdf = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const arquivo = await relatorioService.obterCaminhoArquivo(id);

    res.download(arquivo.caminho, arquivo.nomeArquivo, (error) => {
      if (error) {
        console.error('Erro ao descarregar PDF:', error);
      }
    });
  }
);

export const previewPdf = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const arquivo = await relatorioService.obterCaminhoArquivo(id);

    res.setHeader('Content-Type', 'application/pdf');
    return res.sendFile(arquivo.caminho);
  }
);

export const exportarWord = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const caminho = await relatorioService.gerarWordParaRelatorio(id);

    res.download(caminho, `relatorio-${id}.docx`, (error) => {
      if (error) {
        console.error('Erro ao descarregar Word:', error);
      }
    });
  }
);

export const eliminar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await relatorioService.eliminarRelatorio(id);
    return res.status(204).send();
  }
);