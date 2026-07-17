import { Request, Response, NextFunction } from 'express';


export type Role = 'ADMIN' | 'RH' | 'FUNCIONARIO';

export type Modulo =
  | 'funcionarios'
  | 'relatorios'
  | 'exportacoes'
  | 'utilizadores'
  | 'departamentos'
  | 'projetos';

export type Accao = 'ver' | 'criar' | 'editar' | 'eliminar';

export const permissoes: Record<Modulo, Record<Accao, Role[]>> = {
  funcionarios: {
    ver:      ['ADMIN', 'RH', 'FUNCIONARIO'],
    criar:    ['ADMIN', 'RH'],
    editar:   ['ADMIN', 'RH'],
    eliminar: ['ADMIN'],
  },
  relatorios: {
    ver:      ['ADMIN', 'RH', 'FUNCIONARIO'],
    criar:    ['ADMIN', 'RH'],
    editar:   ['ADMIN'],
    eliminar: ['ADMIN'],
  },
  exportacoes: {
    ver:      ['ADMIN', 'RH'],
    criar:    ['ADMIN', 'RH'],
    editar:   ['ADMIN'],
    eliminar: ['ADMIN'],
  },
  utilizadores: {
    ver:      ['ADMIN'],
    criar:    ['ADMIN'],
    editar:   ['ADMIN'],
    eliminar: ['ADMIN'],
  },
  departamentos: {
    ver:      ['ADMIN', 'RH', 'FUNCIONARIO'],
    criar:    ['ADMIN', 'RH'],
    editar:   ['ADMIN', 'RH'],
    eliminar: ['ADMIN'],
  },
  projetos: {
    ver:      ['ADMIN', 'RH', 'FUNCIONARIO'],
    criar:    ['ADMIN', 'RH'],
    editar:   ['ADMIN', 'RH'],
    eliminar: ['ADMIN'],
  },
};


export function temPermissao(role: Role | string, modulo: Modulo, accao: Accao): boolean {
  const roleNormalizada = String(role).toUpperCase() as Role;
  return permissoes[modulo]?.[accao]?.includes(roleNormalizada) ?? false;
}

