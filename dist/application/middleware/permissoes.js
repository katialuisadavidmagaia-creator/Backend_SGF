"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.temPermissao = temPermissao;
// Matriz de permissões: role -> modulo -> acções permitidas
const permissoes = {
    ADMIN: {
        departamentos: ['listar', 'criar', 'editar', 'eliminar', 'aprovar'],
        projetos: ['listar', 'criar', 'editar', 'eliminar', 'ver', 'aprovar'],
        relatorios: ['listar', 'criar', 'editar', 'eliminar', 'aprovar'],
        funcionarios: ['listar', 'criar', 'editar', 'eliminar', 'aprovar'],
        utilizadores: ['listar', 'criar', 'editar', 'eliminar', 'aprovar'],
        exportacoes: ['listar', 'criar'],
    },
    RH: {
        departamentos: ['listar', 'criar', 'editar', 'aprovar'],
        projetos: ['listar', 'criar', 'editar', 'ver', 'aprovar'],
        relatorios: ['listar', 'criar'],
        funcionarios: ['listar', 'criar', 'editar'],
        exportacoes: ['listar', 'criar'],
    },
    FUNCIONARIO: {
        departamentos: ['listar'],
        projetos: ['listar', 'ver'],
        relatorios: ['listar', 'criar'],
        funcionarios: ['listar'],
    },
};
function temPermissao(role, modulo, accao) {
    return permissoes[role]?.[modulo]?.includes(accao) ?? false;
}
