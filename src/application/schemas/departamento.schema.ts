import { z } from 'zod';

export const criarDepartamentoSchema = z.object({
  nome: z
    .string()
    .min(2, 'Nome deve ter no mínimo 2 caracteres')
    .max(100),

  codigo: z
    .string()
    .min(1, 'Código é obrigatório')
    .max(10)
    .toUpperCase(),

  descricao: z
    .string()
    .max(500)
    .optional(),

  responsavelId: z.coerce
    .number()
    .int()
    .positive()
    .optional(),

  ativo: z
    .boolean()
    .optional()
    .default(true),
});

export const actualizarDepartamentoSchema =
  criarDepartamentoSchema.partial();

export const departamentoIdSchema = z.object({
  id: z.string().uuid('id inválido'),
});

export type CriarDepartamentoInput =
  z.infer<typeof criarDepartamentoSchema>;

export type ActualizarDepartamentoInput =
  z.infer<typeof actualizarDepartamentoSchema>;