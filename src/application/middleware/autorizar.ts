import { Request, Response, NextFunction } from 'express';
import { Role } from '../../shared/constants/roles';
import { ForbiddenError, UnauthorizedError } from '../../shared/errors/exceptions';

type Modulo =
  | 'departamentos'
  | 'projetos'
  | 'relatorios'
  | 'funcionarios'
  | 'utilizadores'
  | 'exportacoes';

type Accao = 'listar' | 'criar' | 'editar' | 'eliminar'|'ver'|'aprovar';

// Matriz de permissões: role -> modulo -> acções permitidas
const permissoes: Record<Role, Partial<Record<Modulo, Accao[]>>> = {
  ADMIN: {
    departamentos: ['listar', 'criar', 'editar', 'eliminar','aprovar','ver'],
    projetos: ['listar', 'criar', 'editar', 'eliminar' ,'ver','aprovar','ver'],
    relatorios: ['listar', 'criar', 'editar', 'eliminar','aprovar','ver'],
    funcionarios: ['listar', 'criar', 'editar', 'eliminar','aprovar','ver'],
    utilizadores: ['listar', 'criar', 'editar', 'eliminar','aprovar','ver'],
    exportacoes: ['listar', 'criar','ver'],
  },
  RH: {
    departamentos: ['listar', 'criar', 'editar','aprovar'],
    projetos: ['listar', 'criar', 'editar' ,'ver'],
    relatorios: ['listar', 'criar','ver'],
    funcionarios: ['listar', 'criar', 'editar','ver'],
    exportacoes: ['listar', 'criar'],
  },
  FUNCIONARIO: {
    departamentos: ['listar'],
    projetos: ['listar','ver'],
    relatorios: ['listar', 'criar','ver'],
    funcionarios: ['listar'],
  },
};

export function temPermissao(role: Role, modulo: Modulo, accao: Accao): boolean {
  return permissoes[role]?.[modulo]?.includes(accao) ?? false;
}

export const autorizar =
  (modulo: Modulo, accao: Accao) =>
  (req: Request, res: Response, next: NextFunction) => {
    const utilizador = (req as any).utilizador;

    if (!utilizador) throw new UnauthorizedError();
    if (!temPermissao(utilizador.role, modulo, accao)) {
      throw new ForbiddenError(
        `Sem permissão para "${accao}" em "${modulo}" com o perfil ${utilizador.role}`
      );
    }

    next();
  };