"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaUtilizadorRepository = void 0;
const prisma_1 = require("../database/prisma");
const Utilizador_1 = require("../../domain/entities/Utilizador");
class PrismaUtilizadorRepository {
    async buscarPorEmail(email) {
        const registo = await prisma_1.prisma.utilizador.findUnique({ where: { email } });
        if (!registo)
            return null;
        return this.paraDominio(registo);
    }
    async buscarPorId(id) {
        const registo = await prisma_1.prisma.utilizador.findUnique({ where: { id } });
        if (!registo)
            return null;
        return this.paraDominio(registo);
    }
    async criar(dados) {
        const registo = await prisma_1.prisma.utilizador.create({
            data: {
                nome: dados.nome,
                email: dados.email,
                senha: dados.senha,
                role: dados.role,
                ativo: true,
            },
        });
        return this.paraDominio(registo);
    }
    async atualizarSenha(id, novaSenhaHash) {
        await prisma_1.prisma.utilizador.update({
            where: { id },
            data: { senha: novaSenhaHash },
        });
    }
    async salvarTokenRecuperacao(id, token, expiraEm) {
        await prisma_1.prisma.utilizador.update({
            where: { id },
            data: {
                tokenRecuperacao: token,
                tokenExpiraEm: expiraEm,
                tokenUsado: false,
            },
        });
    }
    async buscarPorTokenRecuperacao(token) {
        const registo = await prisma_1.prisma.utilizador.findFirst({
            where: { tokenRecuperacao: token, tokenUsado: false },
        });
        if (!registo)
            return null;
        return this.paraDominio(registo);
    }
    async marcarTokenComoUsado(id) {
        await prisma_1.prisma.utilizador.update({
            where: { id },
            data: { tokenUsado: true },
        });
    }
    paraDominio(registo) {
        return Utilizador_1.Utilizador.criar({
            id: registo.id,
            nome: registo.nome,
            email: registo.email,
            senha: registo.senha,
            role: registo.role,
            ativo: registo.ativo,
            criadoEm: registo.criadoEm,
            atualizadoEm: registo.atualizadoEm,
        });
    }
}
exports.PrismaUtilizadorRepository = PrismaUtilizadorRepository;
