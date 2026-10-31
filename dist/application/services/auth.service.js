"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const password_service_1 = require("../../infrastructure/auth/password.service");
const email_service_1 = require("../../infrastructure/mail/email.service");
const exceptions_1 = require("../../shared/errors/exceptions");
const i18n_1 = require("../../config/i18n");
if (!process.env.JWT_SECRET) {
    throw new Error('CRITICAL: JWT_SECRET environment variable is missing!');
}
const SECRET_KEY = process.env.JWT_SECRET;
class AuthService {
    utilizadorRepository;
    constructor(utilizadorRepository) {
        this.utilizadorRepository = utilizadorRepository;
    }
    async registar(dados) {
        const existente = await this.utilizadorRepository.buscarPorEmail(dados.email);
        if (existente) {
            throw new exceptions_1.ConflictError((0, i18n_1.t)('auth.userAlreadyExists'));
        }
        const senhaHash = await password_service_1.PasswordHasher.gerarHash(dados.senha);
        const utilizador = await this.utilizadorRepository.criar({
            nome: dados.nome,
            email: dados.email,
            senha: senhaHash,
            role: dados.role,
        });
        return utilizador.paraResponsePublico();
    }
    async login(dados) {
        const utilizador = await this.utilizadorRepository.buscarPorEmail(dados.email);
        if (!utilizador) {
            throw new exceptions_1.UnauthorizedError((0, i18n_1.t)('auth.invalidCredentials'));
        }
        if (!utilizador.ativo) {
            throw new exceptions_1.UnauthorizedError((0, i18n_1.t)('auth.inactiveUser'));
        }
        const senhaValida = await password_service_1.PasswordHasher.comparar(dados.senha, utilizador.senha);
        if (!senhaValida) {
            throw new exceptions_1.UnauthorizedError((0, i18n_1.t)('auth.invalidCredentials'));
        }
        // CORREÇÃO: faltava gerar e devolver o token — a função terminava
        // aqui sem return, por isso o login nunca completava mesmo com
        // credenciais válidas.
        const token = jsonwebtoken_1.default.sign({
            id: utilizador.id,
            email: utilizador.email,
            role: utilizador.role,
        }, SECRET_KEY, {
            expiresIn: '1h',
        });
        return {
            token,
            utilizador: utilizador.paraResponsePublico(),
        };
    }
    async esqueciSenha(dados) {
        const utilizador = await this.utilizadorRepository.buscarPorEmail(dados.email);
        // Não informa se o email existe, por segurança.
        if (!utilizador) {
            return;
        }
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expiraEm = new Date(Date.now() + 60 * 60 * 1000);
        await this.utilizadorRepository
            .salvarTokenRecuperacao(utilizador.id, token, expiraEm);
        await email_service_1.MailService.enviarRecuperacaoSenha(utilizador.email, token);
    }
    async redefinirSenha(dados) {
        const utilizador = await this.utilizadorRepository
            .buscarPorTokenRecuperacao(dados.token);
        if (!utilizador) {
            throw new exceptions_1.NotFoundError((0, i18n_1.t)('auth.invalidRecoveryToken'));
        }
        const novaSenhaHash = await password_service_1.PasswordHasher.gerarHash(dados.novaSenha);
        await this.utilizadorRepository.atualizarSenha(utilizador.id, novaSenhaHash);
        await this.utilizadorRepository
            .marcarTokenComoUsado(utilizador.id);
    }
    async perfil(id) {
        const utilizador = await this.utilizadorRepository.buscarPorId(id);
        if (!utilizador) {
            throw new exceptions_1.NotFoundError((0, i18n_1.t)('auth.userNotFound'));
        }
        return utilizador.paraResponsePublico();
    }
}
exports.AuthService = AuthService;
