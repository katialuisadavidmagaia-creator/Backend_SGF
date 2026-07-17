export interface CreateFuncionario {
  name: string;
  email: string;
  password: string;
  phone?: string;
  birth?: string;
  role?: 'ADMIN' | 'RH' | 'FUNCIONARIO';
  // departamentoId?: string;
}

export interface UpdateFuncionario {
  name?: string;
  email?: string;
  phone?: string;
  birth?: string;
  role?: 'ADMIN' | 'RH' | 'FUNCIONARIO';
  // departamentoId?: string;
}
