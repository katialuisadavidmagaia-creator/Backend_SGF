"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.idParamSchema = exports.atualizarStatusSchema = exports.adicionarFuncionarioSchema = exports.actualizarProjetoSchema = exports.criarProjetoSchema = void 0;
const zod_1 = require("zod");
const statusEnum = zod_1.z.enum([
    'PLANEADO',
    'EM_ANDAMENTO',
    'CONCLUIDO',
    'CANCELADO',
]);
exports.criarProjetoSchema = zod_1.z
    .object({
    nome: zod_1.z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(150),
    descricao: zod_1.z.string().max(1000).optional(),
    dataInicio: zod_1.z.coerce.date(),
    dataFim: zod_1.z.coerce.date().optional(),
    status: statusEnum.default('PLANEADO'),
    departamentoId: zod_1.z.coerce.number().int().positive('departamentoId inválido'),
    responsavelId: zod_1.z.coerce.number().int().positive().optional(),
})
    .refine((dados) => !dados.dataFim || dados.dataFim >= dados.dataInicio, { message: 'dataFim não pode ser anterior à dataInicio', path: ['dataFim'] });
exports.actualizarProjetoSchema = zod_1.z.object({
    nome: zod_1.z.string().min(2).max(150).optional(),
    descricao: zod_1.z.string().max(1000).optional(),
    status: statusEnum.optional(),
    dataInicio: zod_1.z.coerce.date().optional(),
    dataFim: zod_1.z.coerce.date().optional(),
    departamentoId: zod_1.z.coerce.number().int().positive().optional(),
    responsavelId: zod_1.z.coerce.number().int().positive().nullable().optional(),
});
exports.adicionarFuncionarioSchema = zod_1.z.object({
    funcionarioId: zod_1.z.coerce.number().int().positive('funcionarioId inválido'),
});
exports.atualizarStatusSchema = zod_1.z.object({
    status: statusEnum,
});
exports.idParamSchema = zod_1.z.object({
    projetoId: zod_1.z.coerce.number().int().positive('projetoId inválido'),
});
