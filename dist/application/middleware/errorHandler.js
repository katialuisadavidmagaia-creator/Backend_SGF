"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const exceptions_1 = require("../../shared/errors/exceptions");
const errorHandler = (erro, _req, res, _next) => {
    if (erro instanceof exceptions_1.AppError) {
        return res.status(erro.statusCode).json({
            sucesso: false,
            mensagem: erro.message,
            ...(erro instanceof Object && 'details' in erro ? { detalhes: erro.details } : {}),
        });
    }
    console.error('[ERRO NÃO TRATADO]', erro);
    return res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
    });
};
exports.errorHandler = errorHandler;
