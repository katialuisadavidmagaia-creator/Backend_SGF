import { NextFunction, Request, Response } from 'express';
import { JwtService } from '../../infrastructure/auth/jwt.service';
import { UnauthorizedError, ForbiddenError } from '../../shared/errors/exceptions';
import { Role } from '../../shared/constants/roles';

export const autenticar = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token não fornecido'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = JwtService.verificar(token);
    (req as any).utilizador = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch (erro) {
    next(erro);
  }
};

export const autorizar = (...rolesPermitidas: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const utilizador = (req as any).utilizador;

    if (!utilizador) {
      return next(new UnauthorizedError('Não autenticado'));
    }

    // Admins têm acesso irrestrito
    if (utilizador.role === Role.ADMIN || utilizador.role === 'ADMIN') {
      return next();
    }

    if (!rolesPermitidas.includes(utilizador.role)) {
      return next(new ForbiddenError('Não tens permissão para aceder a este recurso'));
    }

    next();
  };
};