"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FuncionarioService = void 0;
const database_1 = require("../../config/database");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const i18n_1 = require("../../config/i18n");
if (!process.env.JWT_SECRET) {
    throw new Error('CRITICAL: JWT_SECRET environment variable is missing!');
}
const SECRET_KEY = process.env.JWT_SECRET;
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    tls: {
        rejectUnauthorized: false,
    },
});
class FuncionarioService {
    /**
     * Buscar funcionário por ID
     */
    async buscarPorId(id) {
        const funcionario = await database_1.prisma.funcionario.findUnique({
            where: { id },
            include: {
                departamento: true,
            },
        });
        if (!funcionario) {
            throw new Error((0, i18n_1.t)('employee.notFound'));
        }
        return funcionario;
    }
    /**
     * Criar funcionário
     *
     * O departamento NÃO é obrigatório no cadastro.
     * Pode ser atribuído posteriormente através da edição do funcionário.
     */
    async createFuncionario(data, operadorId) {
        try {
            console.log('========== INÍCIO DO CADASTRO ==========');
            console.log('Dados recebidos:', {
                name: data.name,
                email: data.email,
                phone: data.phone,
                birth: data.birth,
            });
            const idDoOperador = operadorId ? Number(operadorId) : null;
            const email = data.email.trim().toLowerCase();
            console.log('1. A verificar se o email já existe...');
            const emailExists = await database_1.prisma.funcionario.findUnique({
                where: { email },
            });
            console.log('2. Verificação do email concluída.');
            if (emailExists) {
                console.log('Email já existe.');
                return {
                    success: false,
                    message: (0, i18n_1.t)('employee.emailAlreadyExists'),
                };
            }
            if (!data.password || data.password.length < 8) {
                console.log('Password inválida.');
                return {
                    success: false,
                    message: (0, i18n_1.t)('employee.passwordMinLength'),
                };
            }
            console.log('3. A gerar hash da password...');
            const hashedPassword = await bcrypt_1.default.hash(data.password, 10);
            console.log('4. Hash criado.');
            console.log('5. A criar funcionário no banco...');
            const funcionario = await database_1.prisma.funcionario.create({
                data: {
                    name: data.name,
                    email,
                    password: hashedPassword,
                    phone: data.phone,
                    birth: data.birth ? String(data.birth) : undefined,
                    perfil: 'USER',
                },
                include: {
                    departamento: true,
                },
            });
            console.log('6. Funcionário criado. ID:', funcionario.id);
            const possuiOperadorValido = idDoOperador !== null &&
                !isNaN(idDoOperador) &&
                idDoOperador > 0;
            console.log('7. A criar auditLog...');
            await database_1.prisma.auditLog.create({
                data: {
                    funcionarioId: possuiOperadorValido
                        ? idDoOperador
                        : funcionario.id,
                    acao: 'CRIAR_FUNCIONARIO',
                    descricao: possuiOperadorValido
                        ? `O administrador ID ${idDoOperador} criou o funcionário ${funcionario.name}.`
                        : `O próprio funcionário ${funcionario.name} registou a sua conta.`,
                },
            });
            console.log('8. AuditLog criado.');
            const { password, ...funcionarioSemSenha } = funcionario;
            console.log('9. Cadastro concluído com sucesso.');
            console.log('========== FIM DO CADASTRO ==========');
            return {
                success: true,
                data: funcionarioSemSenha,
            };
        }
        catch (error) {
            console.error('========== ERRO NO CADASTRO ==========');
            console.error(error);
            console.error('Mensagem:', error?.message);
            console.error('Código Prisma:', error?.code);
            console.error('Meta:', error?.meta);
            console.error('=======================================');
            return {
                success: false,
                message: error?.message || (0, i18n_1.t)('errors.internalServer'),
            };
        }
    }
    /**
     * Listar todos os funcionários ativos
     */
    async listAllFuncionarios() {
        try {
            const funcionarios = await database_1.prisma.funcionario.findMany({
                where: {
                    ativo: true,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    birth: true,
                    role: true,
                    ativo: true,
                    criadoEm: true,
                    departamento: {
                        select: {
                            id: true,
                            nome: true,
                        },
                    },
                },
            });
            return funcionarios.map((f) => ({
                ...f,
                departamento: f.departamento?.nome || 'Sem Departamento',
                departamentoId: f.departamento?.id || null,
            }));
        }
        catch (error) {
            console.error('Erro ao listar funcionários no Service:', error);
            throw new Error((0, i18n_1.t)('employee.listLoadError'));
        }
    }
    /**
     * Buscar funcionário por ID (ativo)
     */
    async getFuncionarioById(id) {
        const funcionario = await database_1.prisma.funcionario.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                birth: true,
                role: true,
                ativo: true,
                criadoEm: true,
                departamento: {
                    select: {
                        id: true,
                        nome: true,
                    },
                },
            },
        });
        if (!funcionario || !funcionario.ativo) {
            return null;
        }
        return funcionario;
    }
    /**
     * Atualizar funcionário
     *
     * O departamento continua disponível aqui para que
     * ADMIN/RH possa atribuí-lo posteriormente.
     */
    async updateFuncionario(id, data, operadorId) {
        try {
            const funcionarioOriginal = await database_1.prisma.funcionario.findUnique({
                where: { id },
            });
            if (!funcionarioOriginal || !funcionarioOriginal.ativo) {
                return {
                    success: false,
                    message: (0, i18n_1.t)('employee.notFound'),
                };
            }
            if (data.email &&
                data.email !== funcionarioOriginal.email) {
                const emailExiste = await database_1.prisma.funcionario.findUnique({
                    where: {
                        email: data.email.trim().toLowerCase(),
                    },
                });
                if (emailExiste) {
                    return {
                        success: false,
                        message: (0, i18n_1.t)('employee.emailAlreadyUsed'),
                    };
                }
            }
            /**
             * Só verifica o departamento se alguém tentar
             * atribuir um departamento durante a edição.
             */
            if (data.departamentoId) {
                const departamento = await database_1.prisma.departamento.findUnique({
                    where: {
                        id: data.departamentoId,
                    },
                });
                if (!departamento) {
                    return {
                        success: false,
                        message: 'O departamento selecionado não existe.',
                    };
                }
            }
            const updateData = {
                ...(data.name !== undefined && {
                    name: data.name,
                }),
                ...(data.email !== undefined && {
                    email: data.email.trim().toLowerCase(),
                }),
                ...(data.phone !== undefined && {
                    phone: data.phone,
                }),
                ...(data.birth !== undefined && {
                    birth: String(data.birth),
                }),
                ...(data.role !== undefined && {
                    role: data.role,
                }),
                ...(data.departamentoId !== undefined && {
                    departamento: {
                        connect: {
                            id: data.departamentoId,
                        },
                    },
                }),
            };
            if (data.password) {
                if (data.password.length < 8) {
                    return {
                        success: false,
                        message: (0, i18n_1.t)('employee.passwordMinLength'),
                    };
                }
                updateData.password = await bcrypt_1.default.hash(data.password, 10);
            }
            const funcionarioAtualizado = await database_1.prisma.funcionario.update({
                where: { id },
                data: updateData,
                include: {
                    departamento: true,
                },
            });
            await database_1.prisma.auditLog.create({
                data: {
                    funcionarioId: operadorId,
                    acao: 'ATUALIZAR_FUNCIONARIO',
                    descricao: `Atualizou os dados do funcionário ID ${id}.`,
                },
            });
            const { password, ...funcionarioSemSenha } = funcionarioAtualizado;
            return {
                success: true,
                data: funcionarioSemSenha,
            };
        }
        catch (error) {
            console.error('Erro ao atualizar funcionário:', error);
            return {
                success: false,
                message: error?.message ||
                    (0, i18n_1.t)('errors.internalServer'),
            };
        }
    }
    /**
     * Desativar funcionário
     */
    async deleteFuncionario(id, operadorId) {
        try {
            const funcionario = await database_1.prisma.funcionario.findUnique({
                where: { id },
            });
            if (!funcionario) {
                return {
                    success: false,
                    message: (0, i18n_1.t)('employee.notFound'),
                };
            }
            await database_1.prisma.funcionario.update({
                where: { id },
                data: {
                    ativo: false,
                },
            });
            await database_1.prisma.auditLog.create({
                data: {
                    funcionarioId: operadorId,
                    acao: 'DESATIVAR_FUNCIONARIO',
                    descricao: `Desativou o funcionário ID ${id}.`,
                },
            });
            return {
                success: true,
            };
        }
        catch (error) {
            console.error(error);
            return {
                success: false,
                message: error?.message ||
                    (0, i18n_1.t)('employee.deleteError'),
            };
        }
    }
    /**
     * Login
     */
    async login(email, password) {
        try {
            const funcionario = await database_1.prisma.funcionario.findUnique({
                where: {
                    email: email.trim().toLowerCase(),
                },
            });
            if (!funcionario) {
                return {
                    success: false,
                    message: (0, i18n_1.t)('auth.invalidCredentials'),
                };
            }
            if (!funcionario.ativo) {
                return {
                    success: false,
                    message: (0, i18n_1.t)('employee.deactivated'),
                };
            }
            const passwordMatch = await bcrypt_1.default.compare(password, funcionario.password);
            if (!passwordMatch) {
                return {
                    success: false,
                    message: (0, i18n_1.t)('auth.invalidCredentials'),
                };
            }
            const token = jsonwebtoken_1.default.sign({
                id: funcionario.id,
                email: funcionario.email,
                role: funcionario.role,
            }, SECRET_KEY, {
                expiresIn: '1h',
            });
            await database_1.prisma.auditLog.create({
                data: {
                    funcionarioId: funcionario.id,
                    acao: 'LOGIN',
                    descricao: 'Utilizador autenticado no sistema.',
                },
            });
            return {
                success: true,
                data: {
                    token,
                    funcionario: {
                        id: funcionario.id,
                        name: funcionario.name,
                        email: funcionario.email,
                        role: funcionario.role,
                    },
                },
            };
        }
        catch (error) {
            console.error(error);
            return {
                success: false,
                message: (0, i18n_1.t)('errors.internalServer'),
            };
        }
    }
    /**
     * Recuperar password
     */
    async forgotPassword(email) {
        const funcionario = await database_1.prisma.funcionario.findUnique({
            where: { email },
        });
        if (!funcionario || !funcionario.ativo) {
            return {
                success: false,
                message: (0, i18n_1.t)('auth.recoveryEmailSent'),
            };
        }
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expira_em = new Date(Date.now() + 5 * 60 * 1000);
        await database_1.prisma.tokenRecuperacao.deleteMany({
            where: {
                funcionarioId: funcionario.id,
            },
        });
        await database_1.prisma.tokenRecuperacao.create({
            data: {
                funcionarioId: funcionario.id,
                token,
                expiraEm: expira_em,
            },
        });
        const link = `${process.env.FRONTEND_URL}/redefinir-password?token=${token}`;
        try {
            await transporter.sendMail({
                from: `"SGF" <${process.env.SMTP_USER}>`,
                to: email,
                subject: (0, i18n_1.t)('email.recoverySubject'),
                html: `
          <p>${(0, i18n_1.t)('email.hello')}</p>

          <p>${(0, i18n_1.t)('email.recoveryInstruction')}</p>

          <a href="${link}">
            ${link}
          </a>

          <p>${(0, i18n_1.t)('email.expiration')}</p>
        `,
            });
            return {
                success: true,
                message: (0, i18n_1.t)('auth.recoveryEmailSent'),
            };
        }
        catch (error) {
            console.error('Erro ao enviar e-mail:', error);
            return {
                success: false,
                message: (0, i18n_1.t)('auth.emailSendError'),
            };
        }
    }
    /**
     * Redefinir password
     */
    async resetPassword(token, novaPassword) {
        const registro = await database_1.prisma.tokenRecuperacao.findUnique({
            where: { token },
        });
        if (!registro) {
            return {
                success: false,
                message: (0, i18n_1.t)('password.invalidLink'),
            };
        }
        if (registro.usado) {
            return {
                success: false,
                message: (0, i18n_1.t)('password.alreadyUsed'),
            };
        }
        if (registro.expiraEm < new Date()) {
            return {
                success: false,
                message: (0, i18n_1.t)('password.expired'),
            };
        }
        if (novaPassword.length < 8) {
            return {
                success: false,
                message: (0, i18n_1.t)('password.minLength'),
            };
        }
        const hashedPassword = await bcrypt_1.default.hash(novaPassword, 10);
        await database_1.prisma.$transaction([
            database_1.prisma.funcionario.update({
                where: {
                    id: registro.funcionarioId,
                },
                data: {
                    password: hashedPassword,
                },
            }),
            database_1.prisma.tokenRecuperacao.update({
                where: {
                    token,
                },
                data: {
                    usado: true,
                },
            }),
            database_1.prisma.auditLog.create({
                data: {
                    funcionarioId: registro.funcionarioId,
                    acao: 'PASSWORD_REDEFINIDA',
                    descricao: 'A password foi redefinida utilizando o token de recuperação.',
                },
            }),
        ]);
        return {
            success: true,
            message: (0, i18n_1.t)('password.resetSuccess'),
        };
    }
    /**
     * Obter perfil
     */
    async getPerfil(id) {
        const funcionario = await database_1.prisma.funcionario.findUnique({
            where: { id },
            include: {
                departamento: true,
                projetos: {
                    include: {
                        projeto: true,
                    },
                },
            },
        });
        if (!funcionario || !funcionario.ativo) {
            return null;
        }
        const projetos = funcionario.projetos
            ?.map((pf) => pf.projeto)
            .filter(Boolean) || [];
        return {
            id: funcionario.id,
            name: funcionario.name,
            email: funcionario.email,
            phone: funcionario.phone,
            birth: funcionario.birth,
            role: funcionario.role,
            departamento: funcionario.departamento?.nome ||
                'Sem Departamento',
            departamentoId: funcionario.departamento?.id ||
                null,
            projetosConcluidos: projetos.filter((p) => p.status === 'CONCLUIDO'),
            projetosEmAndamento: projetos.filter((p) => p.status === 'EM_ANDAMENTO'),
        };
    }
    /**
     * Gerar relatório PDF
     */
    async gerarRelatorioPDF(res) {
        try {
            const funcionarios = await database_1.prisma.funcionario.findMany({
                where: {
                    ativo: true,
                },
                orderBy: {
                    name: 'asc',
                },
                select: {
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                },
            });
            const doc = new pdfkit_1.default({
                margin: 50,
            });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename=relatorio_funcionarios.pdf');
            doc.pipe(res);
            doc
                .fontSize(22)
                .fillColor('#0B5ED7')
                .text((0, i18n_1.t)('pdf.systemTitle'), {
                align: 'center',
            });
            doc.moveDown();
            doc
                .fontSize(14)
                .fillColor('#555')
                .text((0, i18n_1.t)('pdf.generalEmployeeReport'), {
                align: 'center',
            });
            doc.moveDown(2);
            funcionarios.forEach((func, index) => {
                doc
                    .font('Helvetica-Bold')
                    .fontSize(12)
                    .fillColor('black')
                    .text(`${index + 1}. ${func.name}`);
                doc
                    .font('Helvetica')
                    .fontSize(10)
                    .fillColor('#444')
                    .text(`Email: ${func.email} | Tel: ${func.phone || 'N/A'} | Função: ${func.role}`);
                doc.moveDown(0.5);
            });
            doc.end();
        }
        catch (error) {
            console.error('Erro ao gerar PDF de funcionários:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    message: (0, i18n_1.t)('errors.internalServer'),
                });
            }
        }
    }
}
exports.FuncionarioService = FuncionarioService;
