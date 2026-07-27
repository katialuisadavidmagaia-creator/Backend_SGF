import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { temPermissao } from './permissoes';
import type { Role, Modulo, Accao } from './permissoes';


const SECRET_KEY = process.env.JWT_SECRET || 'chave_secreta';
declare global {
  namespace Express {
    interface Request {
      utilizador?: {
        [key: string]: any;
        id: number;
      };
    }
  }
}

export function autenticar(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ sucesso: false, mensagem: 'Token não fornecido.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, SECRET_KEY) as {
      id: number;
      email: string;
      role: string;
    };

    req.utilizador = {
      ...payload,
      role: payload.role.toUpperCase() as Role,
    };

    next();
  } catch {
    return res.status(401).json({ sucesso: false, mensagem: 'Token inválido ou expirado.' });
  }
}

export function autorizar(modulo: Modulo, accao: Accao) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.utilizador?.role;

    if (!role) {
      return res.status(401).json({ sucesso: false, mensagem: 'Não autenticado.' });
    }

    if (!temPermissao(role, modulo, accao)) {
      return res.status(403).json({
        sucesso: false,
        mensagem: `Sem permissão para ${accao} em ${modulo}.`,
      });
    }

    next();
  };
}
export default autorizar;