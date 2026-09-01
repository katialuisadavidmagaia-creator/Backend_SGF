import crypto from 'crypto';
import { IUtilizadorRepository } from '../../domain/entities/repositories/interfaces/iUtilizadorRepository';
import { PasswordHasher } from '../../infrastructure/auth/password.service';
import { JwtService } from '../../infrastructure/auth/jwt.service';
import { MailService } from '../../infrastructure/mail/email.service';
import { ConflictError, UnauthorizedError, NotFoundError } from '../../shared/errors/exceptions';
import { RegisterDTO, LoginDTO, ForgotPasswordDTO, ResetPasswordDTO } from '../dto/auth.DTO';

export class AuthService {
  constructor(private readonly utilizadorRepository: IUtilizadorRepository) {}

  async registar(dados: RegisterDTO) {
    const existente = await this.utilizadorRepository.buscarPorEmail(dados.email);
    if (existente) {
      throw new ConflictError('Já existe um utilizador com este email');
    }

    const senhaHash = await PasswordHasher.gerarHash(dados.senha);

    const utilizador = await this.utilizadorRepository.criar({
      nome: dados.nome,
      email: dados.email,
      senha: senhaHash,
      role: dados.role,
    });

    return utilizador.paraResponsePublico();
  }

 async login(dados: LoginDTO) {
  console.log('[LOGIN] email recebido:', dados.email);
  const utilizador = await this.utilizadorRepository.buscarPorEmail(dados.email);
  console.log('[LOGIN] utilizador encontrado:', utilizador ? utilizador.email : null);
  if (!utilizador) {
    throw new UnauthorizedError('Credenciais inválidas');
  }

  console.log('[LOGIN] ativo:', utilizador.ativo);
  if (!utilizador.ativo) {
    throw new UnauthorizedError('Utilizador inativo');
  }

  const senhaValida = await PasswordHasher.comparar(dados.senha, utilizador.senha);
  console.log('[LOGIN] senha válida:', senhaValida);
  if (!senhaValida) {
    throw new UnauthorizedError('Credenciais inválidas');
  }
 }
  async esqueciSenha(dados: ForgotPasswordDTO) {
    const utilizador = await this.utilizadorRepository.buscarPorEmail(dados.email);
    // não diz se o email existe, por segurança
    if (!utilizador) return;

    const token = crypto.randomBytes(32).toString('hex');
    const expiraEm = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await this.utilizadorRepository.salvarTokenRecuperacao(utilizador.id, token, expiraEm);
    await MailService.enviarRecuperacaoSenha(utilizador.email, token);
  }

  async redefinirSenha(dados: ResetPasswordDTO) {
    const utilizador = await this.utilizadorRepository.buscarPorTokenRecuperacao(dados.token);
    if (!utilizador) {
      throw new NotFoundError('Token inválido ou expirado');
    }

    const novaSenhaHash = await PasswordHasher.gerarHash(dados.novaSenha);
    await this.utilizadorRepository.atualizarSenha(utilizador.id, novaSenhaHash);
    await this.utilizadorRepository.marcarTokenComoUsado(utilizador.id);
  }

  async perfil(id: string) {
    const utilizador = await this.utilizadorRepository.buscarPorId(id);
    if (!utilizador) {
      throw new NotFoundError('Utilizador não encontrado');
    }
    return utilizador.paraResponsePublico();
  }
}