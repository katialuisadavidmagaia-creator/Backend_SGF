"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.idParamSchema = exports.gerarRelatorioSchema = exports.criarRelatorioSchema = void 0;
const zod_1 = require("zod");
/* =====================================================
   CRIAR / ENVIAR RELATÓRIO
===================================================== */
exports.criarRelatorioSchema = zod_1.z.object({
    titulo: zod_1.z
        .string()
        .min(2, 'O título deve ter pelo menos 2 caracteres')
        .max(150),
    descricao: zod_1.z
        .string()
        .max(2000)
        .optional(),
    funcionarioId: zod_1.z
        .coerce
        .number()
        .int()
        .positive('funcionarioId inválido'),
});
/* =====================================================
   GERAR RELATÓRIO
===================================================== */
exports.gerarRelatorioSchema = zod_1.z.object({
    titulo: zod_1.z
        .string()
        .min(2, 'O título deve ter pelo menos 2 caracteres')
        .max(150),
    descricao: zod_1.z
        .string()
        .max(2000)
        .optional(),
    tipo: zod_1.z.enum([
        'FUNCIONARIOS',
        'DEPARTAMENTOS',
        'PROJETOS',
        'DESEMPENHO',
    ]),
    departamentoId: zod_1.z
        .string()
        .optional(),
    dataInicio: zod_1.z
        .string()
        .optional(),
    dataFim: zod_1.z
        .string()
        .optional(),
});
/* =====================================================
   ID
===================================================== */
exports.idParamSchema = zod_1.z.object({
    id: zod_1.z
        .coerce
        .number()
        .int()
        .positive('id inválido'),
});
