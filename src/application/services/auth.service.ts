import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { IUtilizadorRepository } from '../../domain/entities/repositories/interfaces/iUtilizadorRepository';
import { PasswordHasher } from '../../infrastructure/auth/password.service';
import { MailService } from '../../infrastructure/mail/email.service';
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../../shared/errors/exceptions';
import {
  RegisterDTO,
  LoginDTO,
  ForgotPasswordDTO,
  ResetPasswordDTO,
} from '../dto/auth.DTO';
import { t } from '../../config/i18n';

if (!process.env.JWT_SECRET) {
  throw new Error('CRITICAL: JWT_SECRET environment variable is missing!');
}

const SECRET_KEY = process.env.JWT_SECRET;

export class AuthService {
  constructor(
    private readonly utilizadorRepository: IUtilizadorRepository
  ) {}

  async registar(dados: RegisterDTO) {
    const existente =
      await this.utilizadorRepository.buscarPorEmail(dados.email);

    if (existente) {
      throw new ConflictError(
        t('auth.userAlreadyExists')
      );
    }

    const senhaHash =
      await PasswordHasher.gerarHash(dados.senha);

    const utilizador =
      await this.utilizadorRepository.criar({
        nome: dados.nome,
        email: dados.email,
        senha: senhaHash,
        role: dados.role,
      });

    return utilizador.paraResponsePublico();
  }

  async login(dados: LoginDTO) {
    const utilizador =
      await this.utilizadorRepository.buscarPorEmail(
        dados.email
      );

    if (!utilizador) {
      throw new UnauthorizedError(
        t('auth.invalidCredentials')
      );
    }

    if (!utilizador.ativo) {
      throw new UnauthorizedError(
        t('auth.inactiveUser')
      );
    }

    const senhaValida =
      await PasswordHasher.comparar(
        dados.senha,
        utilizador.senha
      );

    if (!senhaValida) {
      throw new UnauthorizedError(
        t('auth.invalidCredentials')
      );
    }

    // CORREÇÃO: faltava gerar e devolver o token — a função terminava
    // aqui sem return, por isso o login nunca completava mesmo com
    // credenciais válidas.
    const token = jwt.sign(
      {
        id: utilizador.id,
        email: utilizador.email,
        role: utilizador.role,
      },
      SECRET_KEY,
      {
        expiresIn: '1h',
      }
    );

    return {
      token,
      utilizador: utilizador.paraResponsePublico(),
    };
  }

  async esqueciSenha(
    dados: ForgotPasswordDTO
  ) {
    const utilizador =
      await this.utilizadorRepository.buscarPorEmail(
        dados.email
      );

    // Não informa se o email existe, por segurança.
    if (!utilizador) {
      return;
    }

    const token =
      crypto.randomBytes(32).toString('hex');

    const expiraEm =
      new Date(
        Date.now() + 60 * 60 * 1000
      );

    await this.utilizadorRepository
      .salvarTokenRecuperacao(
        utilizador.id,
        token,
        expiraEm
      );

    await MailService.enviarRecuperacaoSenha(
      utilizador.email,
      token
    );
  }

  async redefinirSenha(
    dados: ResetPasswordDTO
  ) {
    const utilizador =
      await this.utilizadorRepository
        .buscarPorTokenRecuperacao(
          dados.token
        );

    if (!utilizador) {
      throw new NotFoundError(
        t('auth.invalidRecoveryToken')
      );
    }

    const novaSenhaHash =
      await PasswordHasher.gerarHash(
        dados.novaSenha
      );

    await this.utilizadorRepository.atualizarSenha(
      utilizador.id,
      novaSenhaHash
    );

    await this.utilizadorRepository
      .marcarTokenComoUsado(
        utilizador.id
      );
  }

  async perfil(id: string) {
    const utilizador =
      await this.utilizadorRepository.buscarPorId(
        id
      );

    if (!utilizador) {
      throw new NotFoundError(
        t('auth.userNotFound')
      );
    }

    return utilizador.paraResponsePublico();
  }
}