"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecuperacaoService = void 0;
const client_1 = require("@prisma/client");
const crypto_1 = __importDefault(require("crypto"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
class RecuperacaoService {
    async forgotPassword(email) {
        const funcionario = await prisma.funcionario.findUnique({
            where: { email },
        });
        if (!funcionario) {
            return { mensagem: 'Usuário não encontrado.' };
        }
        // Gera um token aleatório e define expiração (1 hora)
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        const resetTokenExpiresAt = new Date(Date.now() + 3600000);
        // Salva o token no banco de dados
        await prisma.funcionario.update({
            where: { id: funcionario.id },
            data: {
                resetToken,
                resetTokenExpiresAt,
            },
        });
        return {
            mensagem: 'Token gerado com sucesso!',
            token: resetToken
        };
    }
    // Redefinir a senha com o token
    async redefinirSenha(token, novaSenha) {
        // Busca o usuário que possui o token E que o token ainda não expirou
        const funcionario = await prisma.funcionario.findFirst({
            where: {
                resetToken: token,
                resetTokenExpiresAt: {
                    gt: new Date(), // 'gt' = greater than (data atual menor que a data de expiração)
                },
            },
        });
        if (!funcionario) {
            throw new Error('Token inválido ou expirado.');
        }
        // Criptografa a nova senha
        const hashedPassword = await bcrypt_1.default.hash(novaSenha, 10);
        // Atualiza a senha e limpa os campos de token
        await prisma.funcionario.update({
            where: { id: funcionario.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiresAt: null,
            },
        });
        return { mensagem: 'Senha redefinida com sucesso!' };
    }
}
exports.RecuperacaoService = RecuperacaoService;
