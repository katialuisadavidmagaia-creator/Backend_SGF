"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const exceptions_1 = require("../../shared/errors/exceptions");
const validate = (schema) => {
    return (req, _res, next) => {
        const resultado = schema.safeParse(req.body);
        if (!resultado.success) {
            return next(new exceptions_1.ValidationError('Dados inválidos', resultado.error.flatten()));
        }
        // Garante que resultado.data é um objeto antes de aplicar o spread
        if (typeof resultado.data === 'object' && resultado.data !== null) {
            req.body = { ...req.body, ...resultado.data };
        }
        else {
            req.body = resultado.data;
        }
        next();
    };
};
exports.validate = validate;
