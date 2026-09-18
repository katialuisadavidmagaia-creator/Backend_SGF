import { Request, Response } from 'express';
import { asyncHandler } from '../../application/middleware/asyncHandler';
import { ValidationError } from '../../shared/errors/exceptions';
import * as relatorioService from '../../application/services/relatorio.service';
import {
  listarRelatoriosPorFuncionario,
  listarRelatoriosPendentes,
  aprovarRelatorio,
  rejeitarRelatorio,
} from '../../application/services/relatorio.service';
// ✅ ADICIONA ISTO:
import { Role } from '../../shared/constants/roles'; // Ajusta o caminho relativo se necessário
/* =====================================================
   LISTAR
===================================================== */
export const listar = asyncHandler(
  async (_req: Request, res: Response) => {
    const relatorios = await relatorioService.listarRelatorios();
    res.json(relatorios);
  }
);

/* =====================================================
   OBTER POR ID
===================================================== */
export const obterPorId = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const relatorio = await relatorioService.obterRelatorioPorId(id);
    res.json(relatorio);
  }
);

/* =====================================================
   UPLOAD / CRIAR
===================================================== */
export const criar = asyncHandler(
  async (req: Request, res: Response) => {
    const arquivo = req.file;

    if (!arquivo) {
      return res.status(422).json({
        sucesso: false,
        mensagem: 'Arquivo é obrigatório',
      });
    }

    const relatorio = await relatorioService.criarRelatorio(req.body, {
      caminho: arquivo.path,
      nomeOriginal: arquivo.originalname,
    });

    res.status(201).json(relatorio);
  }
);

/* =====================================================
   GERAR
===================================================== */
export const gerar = asyncHandler(
  async (req: Request, res: Response) => {
    const utilizador = (req as any).utilizador;

    if (!utilizador?.id) {
      throw new ValidationError('Utilizador não autenticado');
    }

    const relatorio = await relatorioService.gerarRelatorio(
      req.body,
      Number(utilizador.id)
    );

    res.status(201).json(relatorio);
  }
);

/* =====================================================
   EXPORTAR PDF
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

/* =====================================================
   PREVIEW PDF
===================================================== */
export const previewPdf = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const arquivo = await relatorioService.obterCaminhoArquivo(id);

    res.setHeader('Content-Type', 'application/pdf');
    res.sendFile(arquivo.caminho);
  }
);

/* =====================================================
   EXPORTAR WORD
===================================================== */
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

/* =====================================================
   ELIMINAR
===================================================== */
export const eliminar = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await relatorioService.eliminarRelatorio(id);
    res.status(204).send();
  }
);

/* =====================================================
   AUTENTICADO
===================================================== */
export interface RequestAutenticado extends Request {
  utilizador?: {
    id: string;
    email: string;
    role: Role; 
  };
}

/* =====================================================
   MEUS
===================================================== */
export async function meus(req: RequestAutenticado, res: Response) {
  const funcionarioId = Number(req.utilizador!.id);
  const relatorios = await listarRelatoriosPorFuncionario(funcionarioId);
  res.json(relatorios);
}

/* =====================================================
   PENDENTES
===================================================== */
export async function pendentes(_req: Request, res: Response) {
  const relatorios = await listarRelatoriosPendentes();
  res.json(relatorios);
}

/* =====================================================
   APROVAR
===================================================== */
export async function aprovar(req: Request, res: Response) {
  const id = Number(req.params.id);
  const relatorio = await aprovarRelatorio(id);
  res.json(relatorio);
}

/* =====================================================
   REJEITAR
===================================================== */
export async function rejeitar(req: Request, res: Response) {
  const id = Number(req.params.id);
  const relatorio = await rejeitarRelatorio(id);
  res.json(relatorio);
}