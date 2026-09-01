import jwt, { TokenExpiredError, JsonWebTokenError } from 'jsonwebtoken';
import { Role } from '../../shared/constants/roles';
import { UnauthorizedError } from '../../shared/errors/exceptions';

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = '8h';

export interface JwtPayload {
  id: string;
  email: string;
  role: Role;
}

export class JwtService {
  static gerar(payload: JwtPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  static verificar(token: string): JwtPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch (erro) {
      if (erro instanceof TokenExpiredError) {
        throw new UnauthorizedError('Sessão expirada, faça login novamente');
      }
      if (erro instanceof JsonWebTokenError) {
        throw new UnauthorizedError('Token inválido');
      }
      throw new UnauthorizedError('Falha na autenticação');
    }
  }
}