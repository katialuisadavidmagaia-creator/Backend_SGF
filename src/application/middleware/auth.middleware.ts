import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { temPermissao, type Modulo, type Accao } from './permissoes';

const SECRET_KEY = process.env.JWT_SECRET || 'chave_secreta';

declare global {
  namespace Express {
    interface Request {
      utilizador?: {
        [key: string]: any;
        id: number;
        role: Role;
      };
    }
  }
}

interface TokenPayload {
  id: number;
  email: string;
  role: string;
}

// Decodifica o token e preenche req.utilizador. Tem de correr ANTES de autorizar().
export function autenticar(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ sucesso: false, mensagem: 'Token não fornecido.' });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({ sucesso: false, mensagem: 'Token não fornecido.' });
  }

  try {
    const payload = jwt.verify(token, SECRET_KEY) as TokenPayload;

    if (!payload?.role) {
      return res.status(401).json({ sucesso: false, mensagem: 'Token inválido: role em falta.' });
    }

    const roleNormalizada = payload.role.toUpperCase();

    if (!Object.values(Role).includes(roleNormalizada as Role)) {
      return res.status(401).json({ sucesso: false, mensagem: 'Token inválido: role desconhecida.' });
    }

    req.utilizador = {
      ...payload,
      role: roleNormalizada as Role,
    };

    next();
  } catch (erro) {
    if (erro instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Token expirado.',
        codigo: 'TOKEN_EXPIRADO',
      });
    }

    if (erro instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Token inválido.',
        codigo: 'TOKEN_INVALIDO',
      });
    }

    return res.status(401).json({
      sucesso: false,
      mensagem: 'Falha na autenticação.',
      codigo: 'ERRO_AUTENTICACAO',
    });
  }
}


export function autorizar(modulo: Modulo, accao: Accao) {
  return (req: Request, res: Response, next: NextFunction) => {
    const utilizador = req.utilizador;

    if (!utilizador?.role) {
      return res.status(401).json({ sucesso: false, mensagem: 'Não autenticado.' });
    }

    if (!temPermissao(utilizador.role, modulo, accao)) {
      return res.status(403).json({
        sucesso: false,
        mensagem: `Sem permissão para ${accao} em ${modulo}.`,
      });
    }

    next();
  };
}