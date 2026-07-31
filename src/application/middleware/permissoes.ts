import { Role } from '@prisma/client';

export type Modulo =
  | 'departamentos'
  | 'projetos'
  | 'relatorios'
  | 'funcionarios'
  | 'utilizadores'
  | 'exportacoes';

export type Accao = 'listar' | 'criar' | 'editar' | 'eliminar' | 'ver';

// Matriz de permissões: role -> modulo -> acções permitidas
const permissoes: Record<Role, Partial<Record<Modulo, Accao[]>>> = {
  ADMIN: {
    departamentos: ['listar', 'criar', 'editar', 'eliminar'],
    projetos: ['listar', 'criar', 'editar', 'eliminar', 'ver'],
    relatorios: ['listar', 'criar', 'editar', 'eliminar'],
    funcionarios: ['listar', 'criar', 'editar', 'eliminar'],
    utilizadores: ['listar', 'criar', 'editar', 'eliminar'],
    exportacoes: ['listar', 'criar'],
  },
  RH: {
    departamentos: ['listar', 'criar', 'editar'],
    projetos: ['listar', 'criar', 'editar', 'ver'],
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

export function temPermissao(role: Role, modulo: Modulo, accao: Accao): boolean {
  return permissoes[role]?.[modulo]?.includes(accao) ?? false;
}