import { Utilizador } from '../../Utilizador';

export interface IUtilizadorRepository {
  buscarPorEmail(email: string): Promise<Utilizador | null>;
  buscarPorId(id: string): Promise<Utilizador | null>;
  criar(dados: { nome: string; email: string; senha: string; role: string }): Promise<Utilizador>;
  atualizarSenha(id: string, novaSenhaHash: string): Promise<void>;
  salvarTokenRecuperacao(id: string, token: string, expiraEm: Date): Promise<void>;
  buscarPorTokenRecuperacao(token: string): Promise<Utilizador | null>;
  marcarTokenComoUsado(id: string): Promise<void>;
}