import { z } from 'zod';

const statusEnum = z.enum(['EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO']);

export const criarProjetoSchema = z
  .object({
    nome: z.string().min(2).max(150),
    descricao: z.string().max(1000).optional(),
    dataInicio: z.coerce.date().optional(),
    dataFim: z.coerce.date().optional(),
    status: statusEnum.default('EM_ANDAMENTO'),
    funcionariosIds: z.array(z.coerce.number().int().positive()).min(1, 'Selecione pelo menos um funcionário'),
  })
  .refine((dados) => !dados.dataFim || !dados.dataInicio || dados.dataFim >= dados.dataInicio, {
    message: 'dataFim não pode ser anterior à dataInicio',
    path: ['dataFim'],
  });

export const actualizarProjetoSchema = z.object({
  nome: z.string().min(2).max(150).optional(),
  descricao: z.string().max(1000).optional(),
  status: statusEnum.optional(),
  dataFim: z.coerce.date().optional(),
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