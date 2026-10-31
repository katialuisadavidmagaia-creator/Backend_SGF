"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const exceptions_1 = require("../../shared/errors/exceptions");
class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    registar = async (req, res) => {
        const utilizador = await this.authService.registar(req.body);
        return res.status(201).json({ sucesso: true, dados: utilizador });
    };
    login = async (req, res) => {
        const resultado = await this.authService.login(req.body);
        return res.status(200).json({ sucesso: true, dados: resultado });
    };
    esqueciSenha = async (req, res) => {
        await this.authService.esqueciSenha(req.body);
        return res.status(200).json({
            sucesso: true,
            mensagem: 'Se o email existir, receberás instruções de recuperação',
        });
    };
    redefinirSenha = async (req, res) => {
        await this.authService.redefinirSenha(req.body);
        return res.status(200).json({ sucesso: true, mensagem: 'Senha redefinida com sucesso' });
    };
    perfil = async (req, res) => {
        if (!req.utilizador)
            throw new exceptions_1.UnauthorizedError();
        const utilizador = await this.authService.perfil(req.utilizador.id);
        return res.status(200).json({ sucesso: true, dados: utilizador });
    };
}
exports.AuthController = AuthController;
