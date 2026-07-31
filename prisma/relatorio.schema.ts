import { z } from 'zod';

export const criarRelatorioSchema = z.object({
  titulo: z.string().min(2).max(150),
  descricao: z.string().max(2000).optional(),
  funcionarioId: z.coerce.number().int().positive('funcionarioId inválido'),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('id inválido'),
});

export type CriarRelatorioInput = z.infer<typeof criarRelatorioSchema>;