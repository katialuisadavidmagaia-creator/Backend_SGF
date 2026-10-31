"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FuncionarioController = void 0;
const funcionarios_service_1 = require("../../application/services/funcionarios.service");
const client_1 = require("@prisma/client");
const i18n_1 = require("../../config/i18n");
const prisma = new client_1.PrismaClient();
const service = new funcionarios_service_1.FuncionarioService();
class FuncionarioController {
    async descarregarRelatorio(req, res) {
        try {
            await service.gerarRelatorioPDF(res);
        }
        catch (err) {
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('report.pdfGenerateError'),
            });
        }
    }
    async createFuncionario(req, res) {
        try {
            const { name, email, senha, password, confirmSenha, phone, birth, } = req.body;
            const senhaFinal = senha || password;
            if (!name || !email || !senhaFinal) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.requiredFields'),
                });
            }
            if (confirmSenha && senhaFinal !== confirmSenha) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.passwordMismatch'),
                });
            }
            // Cadastro público: não precisa de token
            const resultado = await service.createFuncionario({
                name,
                email,
                password: senhaFinal, // Mapeado corretamente para a propriedade password
                phone,
                birth,
            });
            if (!resultado.success) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(201).json({
                sucesso: true,
                mensagem: (0, i18n_1.t)('employee.created'),
                data: resultado.data,
            });
        }
        catch (err) {
            console.error('Erro ao criar funcionário:', err);
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async listAllFuncionario(req, res) {
        try {
            const funcionarios = await service.listAllFuncionarios();
            return res.status(200).json({
                sucesso: true,
                data: funcionarios,
            });
        }
        catch (err) {
            console.error('Erro na rota listAllFuncionario:', err);
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('employee.listLoadError'),
            });
        }
    }
    async getFuncionarioById(req, res) {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.invalidId'),
                });
            }
            const funcionario = await service.getFuncionarioById(id);
            if (!funcionario) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.notFound'),
                });
            }
            return res.status(200).json({
                sucesso: true,
                data: funcionario,
            });
        }
        catch (err) {
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async getProfile(req, res) {
        try {
            const userId = req.utilizador?.id;
            if (!userId || isNaN(Number(userId))) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('errors.unauthorized'),
                });
            }
            const user = await prisma.funcionario.findUnique({
                where: {
                    id: Number(userId),
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                    departamento: {
                        select: {
                            id: true,
                            nome: true,
                        },
                    },
                },
            });
            if (!user) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.notFound'),
                });
            }
            return res.status(200).json({
                sucesso: true,
                data: user,
            });
        }
        catch (error) {
            console.error('Erro ao buscar perfil:', error);
            return res.status(500).json({
                sucesso: false,
                mensagem: error.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async updateFuncionario(req, res) {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.invalidId'),
                });
            }
            const operadorId = req.utilizador?.id;
            const { name, email, phone, birth, role, password, departamentoId, } = req.body;
            // Apenas atualiza campos enviados
            const dadosAtualizacao = {};
            if (name !== undefined) {
                dadosAtualizacao.name = name;
            }
            if (email !== undefined) {
                dadosAtualizacao.email = email;
            }
            if (phone !== undefined) {
                dadosAtualizacao.phone = phone;
            }
            if (birth !== undefined) {
                dadosAtualizacao.birth = birth;
            }
            if (role !== undefined) {
                dadosAtualizacao.role = role;
            }
            if (departamentoId !== undefined) {
                // Se for string vazia ou null, define como null, caso contrário garante a conversão
                dadosAtualizacao.departamentoId = departamentoId ? Number(departamentoId) : null;
            }
            // Só altera password se vier preenchida
            if (password) {
                dadosAtualizacao.password = password;
            }
            const resultado = await service.updateFuncionario(id, dadosAtualizacao, operadorId);
            if (!resultado.success) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(200).json({
                sucesso: true,
                mensagem: (0, i18n_1.t)('employee.updated'),
                data: resultado.data,
            });
        }
        catch (err) {
            console.error('Erro ao atualizar funcionário:', err);
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async deleteFuncionario(req, res) {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('employee.invalidId'),
                });
            }
            const operadorId = req.utilizador?.id;
            const resultado = await service.deleteFuncionario(id, operadorId);
            if (!resultado.success) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(200).json({
                sucesso: true,
                mensagem: (0, i18n_1.t)('employee.deleted'),
            });
        }
        catch (err) {
            return res.status(400).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('employee.deleteError'),
            });
        }
    }
    // Autenticação & Segurança
    async login(req, res) {
        try {
            const { email, senha, password } = req.body;
            const senhaFinal = senha || password;
            if (!email || !senhaFinal) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('auth.emailAndPasswordRequired'),
                });
            }
            const resultado = await service.login(email, senhaFinal);
            if (!resultado.success) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(200).json({
                sucesso: true,
                ...resultado.data,
            });
        }
        catch (err) {
            console.error('ERRO NO LOGIN:', err);
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('auth.emailRequired'),
                });
            }
            const resultado = await service.forgotPassword(email);
            if (!resultado.success) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(200).json({
                sucesso: true,
                mensagem: resultado.message,
            });
        }
        catch (err) {
            return res.status(500).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.internalServer'),
            });
        }
    }
    async resetPassword(req, res) {
        try {
            const { token, novaPassword, } = req.body;
            if (!token || !novaPassword) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('validation.tokenAndPasswordRequired'),
                });
            }
            if (novaPassword.length < 8) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: (0, i18n_1.t)('password.minLength'),
                });
            }
            const resultado = await service.resetPassword(token, novaPassword);
            if (!resultado.success) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: resultado.message,
                });
            }
            return res.status(200).json({
                sucesso: true,
                mensagem: resultado.message,
            });
        }
        catch (err) {
            return res.status(400).json({
                sucesso: false,
                mensagem: err.message || (0, i18n_1.t)('errors.operationFailed'),
            });
        }
    }
}
exports.FuncionarioController = FuncionarioController;
