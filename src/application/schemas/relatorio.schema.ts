import { z } from 'zod';

/* =====================================================
   CRIAR / ENVIAR RELATÓRIO
===================================================== */

export const criarRelatorioSchema = z.object({
  titulo: z
    .string()
    .min(2, 'O título deve ter pelo menos 2 caracteres')
    .max(150),

  descricao: z
    .string()
    .max(2000)
    .optional(),

  funcionarioId: z
    .coerce
    .number()
    .int()
    .positive('funcionarioId inválido'),
});

/* =====================================================
   GERAR RELATÓRIO
===================================================== */

export const gerarRelatorioSchema = z.object({
  titulo: z
    .string()
    .min(2, 'O título deve ter pelo menos 2 caracteres')
    .max(150),

  descricao: z
    .string()
    .max(2000)
    .optional(),

  tipo: z.enum([
    'FUNCIONARIOS',
    'DEPARTAMENTOS',
    'PROJETOS',
    'DESEMPENHO',
  ]),

  departamentoId: z
    .string()
    .optional(),

  dataInicio: z
    .string()
    .optional(),

  dataFim: z
    .string()
    .optional(),
});

/* =====================================================
   ID
===================================================== */

export const idParamSchema = z.object({
  id: z
    .coerce
    .number()
    .int()
    .positive('id inválido'),
});

export type CriarRelatorioInput = z.infer<typeof criarRelatorioSchema>;
export type GerarRelatorioInput = z.infer<typeof gerarRelatorioSchema>;