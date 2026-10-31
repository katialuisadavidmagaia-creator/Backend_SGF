"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departamentoIdSchema = exports.actualizarDepartamentoSchema = exports.criarDepartamentoSchema = void 0;
const zod_1 = require("zod");
exports.criarDepartamentoSchema = zod_1.z.object({
    nome: zod_1.z
        .string()
        .min(2, 'Nome deve ter no mínimo 2 caracteres')
        .max(100),
    codigo: zod_1.z
        .string()
        .min(1, 'Código é obrigatório')
        .max(10)
        .toUpperCase(),
    descricao: zod_1.z
        .string()
        .max(500)
        .optional(),
    responsavelId: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .optional(),
    ativo: zod_1.z
        .boolean()
        .optional()
        .default(true),
});
exports.actualizarDepartamentoSchema = exports.criarDepartamentoSchema.partial();
exports.departamentoIdSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('id inválido'),
});
