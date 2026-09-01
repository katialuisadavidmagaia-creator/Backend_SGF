import { Role } from "../../shared/constants/roles";

export type Modulo =
  | 'departamentos'
  | 'projetos'
  | 'relatorios'
  | 'funcionarios'
  | 'utilizadores'
  | 'exportacoes';

export type Accao = 'listar' | 'criar' | 'editar' | 'eliminar' | 'ver'| 'aprovar';

// Matriz de permissões: role -> modulo -> acções permitidas
const permissoes: Record<Role, Partial<Record<Modulo, Accao[]>>> = {
  ADMIN: {
    departamentos: ['listar', 'criar', 'editar', 'eliminar','aprovar'],
    projetos: ['listar', 'criar', 'editar', 'eliminar', 'ver','aprovar'],
    relatorios: ['listar', 'criar', 'editar', 'eliminar','aprovar'],
    funcionarios: ['listar', 'criar', 'editar', 'eliminar','aprovar'],
    utilizadores: ['listar', 'criar', 'editar', 'eliminar','aprovar'],
    exportacoes: ['listar', 'criar'],
  },
  RH: {
    departamentos: ['listar', 'criar', 'editar','aprovar'],
    projetos: ['listar', 'criar', 'editar', 'ver','aprovar'],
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