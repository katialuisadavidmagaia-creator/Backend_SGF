"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.autorizar = exports.autenticar = void 0;
const jwt_service_1 = require("../../infrastructure/auth/jwt.service");
const exceptions_1 = require("../../shared/errors/exceptions");
const roles_1 = require("../../shared/constants/roles");
const autenticar = (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new exceptions_1.UnauthorizedError('Token não fornecido'));
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = jwt_service_1.JwtService.verificar(token);
        req.utilizador = {
            id: payload.id,
            email: payload.email,
            role: payload.role,
        };
        next();
    }
    catch (erro) {
        next(erro);
    }
};
exports.autenticar = autenticar;
const autorizar = (...rolesPermitidas) => {
    return (req, _res, next) => {
        const utilizador = req.utilizador;
        if (!utilizador) {
            return next(new exceptions_1.UnauthorizedError('Não autenticado'));
        }
        // Admins têm acesso irrestrito
        if (utilizador.role === roles_1.Role.ADMIN || utilizador.role === 'ADMIN') {
            return next();
        }
        if (!rolesPermitidas.includes(utilizador.role)) {
            return next(new exceptions_1.ForbiddenError('Não tens permissão para aceder a este recurso'));
        }
        next();
    };
};
exports.autorizar = autorizar;
