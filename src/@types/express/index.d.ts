import { Role } from '../../shared/constants/roles';

declare global {
  namespace Express {
    interface Request {
      utilizador?: {
        id: string;
        email: string;
        role: Role;
      };
    }
  }
}

export {};