"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.autorizar = void 0;
exports.temPermissao = temPermissao;
const exceptions_1 = require("../../shared/errors/exceptions");
// Matriz de permissões: role -> modulo -> acções permitidas
const permissoes = {
    ADMIN: {
        departamentos: ['listar', 'criar', 'editar', 'eliminar', 'aprovar', 'ver'],
        projetos: ['listar', 'criar', 'editar', 'eliminar', 'ver', 'aprovar', 'ver'],
        relatorios: ['listar', 'criar', 'editar', 'eliminar', 'aprovar', 'ver'],
        funcionarios: ['listar', 'criar', 'editar', 'eliminar', 'aprovar', 'ver'],
        utilizadores: ['listar', 'criar', 'editar', 'eliminar', 'aprovar', 'ver'],
        exportacoes: ['listar', 'criar', 'ver'],
    },
    RH: {
        departamentos: ['listar', 'criar', 'editar', 'aprovar'],
        projetos: ['listar', 'criar', 'editar', 'ver'],
        relatorios: ['listar', 'criar', 'ver'],
        funcionarios: ['listar', 'criar', 'editar', 'ver'],
        exportacoes: ['listar', 'criar'],
    },
    FUNCIONARIO: {
        departamentos: ['listar'],
        projetos: ['listar', 'ver'],
        relatorios: ['listar', 'criar', 'ver'],
        funcionarios: ['listar'],
    },
};
function temPermissao(role, modulo, accao) {
    return permissoes[role]?.[modulo]?.includes(accao) ?? false;
}
const autorizar = (modulo, accao) => (req, res, next) => {
    const utilizador = req.utilizador;
    if (!utilizador)
        throw new exceptions_1.UnauthorizedError();
    if (!temPermissao(utilizador.role, modulo, accao)) {
        throw new exceptions_1.ForbiddenError(`Sem permissão para "${accao}" em "${modulo}" com o perfil ${utilizador.role}`);
    }
    next();
};
exports.autorizar = autorizar;
