import { Role } from '../../shared/constants/roles';

export interface UtilizadorResponse {
  id: string;
  nome: string;
  email: string;
  role: Role;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface LoginResponse {
  token: string;
  utilizador: UtilizadorResponse;
}