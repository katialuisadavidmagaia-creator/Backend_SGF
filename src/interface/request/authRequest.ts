export interface RegisterRequestBody {
  nome: string;
  email: string;
  senha: string;
  role?: string;
}

export interface LoginRequestBody {
  email: string;
  senha: string;
}

export interface ForgotPasswordRequestBody {
  email: string;
}

export interface ResetPasswordRequestBody {
  token: string;
  novaSenha: string;
}