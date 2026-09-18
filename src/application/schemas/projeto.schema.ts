import { z } from 'zod';

const statusEnum = z.enum([
  'PLANEADO',
  'EM_ANDAMENTO',
  'CONCLUIDO',
  'CANCELADO',
]);

export const criarProjetoSchema = z
  .object({
    nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(150),
    descricao: z.string().max(1000).optional(),
    dataInicio: z.coerce.date(),
    dataFim: z.coerce.date().optional(),
    status: statusEnum.default('PLANEADO'),
    departamentoId: z.coerce.number().int().positive('departamentoId inválido'),
    responsavelId: z.coerce.number().int().positive().optional(),
  })
  .refine(
    (dados) => !dados.dataFim || dados.dataFim >= dados.dataInicio,
    { message: 'dataFim não pode ser anterior à dataInicio', path: ['dataFim'] }
  );

export const actualizarProjetoSchema = z.object({
  nome: z.string().min(2).max(150).optional(),
  descricao: z.string().max(1000).optional(),
  status: statusEnum.optional(),
  dataInicio: z.coerce.date().optional(),
  dataFim: z.coerce.date().optional(),
  departamentoId: z.coerce.number().int().positive().optional(),
  responsavelId: z.coerce.number().int().positive().nullable().optional(),
});

export const adicionarFuncionarioSchema = z.object({
  funcionarioId: z.coerce.number().int().positive('funcionarioId inválido'),
});

export const atualizarStatusSchema = z.object({
  status: statusEnum,
});

export const idParamSchema = z.object({
  projetoId: z.coerce.number().int().positive('projetoId inválido'),
});

export type CriarProjetoInput = z.infer<typeof criarProjetoSchema>;
export type ActualizarProjetoInput = z.infer<typeof actualizarProjetoSchema>;
export type AdicionarFuncionarioInput = z.infer<typeof adicionarFuncionarioSchema>;
export type AtualizarStatusInput = z.infer<typeof atualizarStatusSchema>;