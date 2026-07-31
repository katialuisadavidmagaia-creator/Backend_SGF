import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      utilizador?:{
        id: number;
        email: string;
        role: Role;
      };
    }
  }
}

export {};