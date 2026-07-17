import { prisma } from "../../config/database";
import { CreateFuncionario } from "../../interface/request/funcionario";
import { Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import { Prisma, role as RoleEnum } from "@prisma/client"; 

if (!process.env.JWT_SECRET) {
  throw new Error("CRITICAL: JWT_SECRET environment variable is missing!");
}

const SECRET_KEY = process.env.JWT_SECRET;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface ServiceResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface UpdateFuncionario {
  name?: string;
  email?: string;
  phone?: string;
  birth?: string;
  role?: RoleEnum; 
  departamentoId?: string; 
  password?: string; 
  perfil:string,
}

export class FuncionarioService {
async createFuncionario(
    data: CreateFuncionario,
    operadorId?: any 
  ): Promise<ServiceResponse<any>> {
    try {
      const idDoOperador = Number(operadorId);

   if (operadorId !== undefined && operadorId !== null && !isNaN(Number(operadorId))) {
  const operadorExiste = await prisma.funcionarios.findUnique({
    where: { 
      id: Number(operadorId) 
    },
  });

  if (!operadorExiste) {
    return {
      success: false,
      message: "Operador inválido ou não autorizado para realizar esta ação.",
    };
  }
}

      const emailExists = await prisma.funcionarios.findUnique({
        where: { email: data.email },
      });

      if (emailExists) {
        return {
          success: false,
          message: "Este e-mail já está cadastrado.",
        };
      }

      if (data.password.length < 8) {
        return {
          success: false,
          message: "A senha deve possuir no mínimo 8 caracteres.",
        };
      }

      if (data.departamentoId) {
        const departamento = await prisma.departamento.findUnique({
          where: { id: String(data.departamentoId) },
        });

        if (!departamento) {
          return {
            success: false,
            message: "Departamento não encontrado.",
          };
        }
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);

      const funcionario = await prisma.funcionarios.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          phone: data.phone,
          birth: data.birth,
          role: data.role as RoleEnum,
          departamentoId: data.departamentoId ? String(data.departamentoId) : null,

          perfil:"USER"
        },
      });

      const possuiOperadorValido = operadorId && !isNaN(idDoOperador) && idDoOperador > 0;

      await prisma.auditLog.create({
        data: {
          funcionario_id: possuiOperadorValido ? idDoOperador : funcionario.id, 
          acao: "CRIAR_FUNCIONARIO",
          descricao: possuiOperadorValido 
            ? `O administrador ID ${idDoOperador} criou o funcionário ${funcionario.name}.`
            : `O próprio funcionário ${funcionario.name} registou a sua conta.`,
        },
      });

      const { password, ...funcionarioSemSenha } = funcionario;

      return {
        success: true,
        data: funcionarioSemSenha,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Erro interno do servidor.",
      };
    }
  }

  async listAllFuncionarios(): Promise<any> {
    try {
      const funcionarios = await prisma.funcionarios.findMany({
        select: {
          id: true,
          name: true,            
          email: true,
          phone: true,         
          birth: true,          
          role: true,          
          departamentoId: true,
          ativo: true,
          criado_em: true,
        },
      });
      return funcionarios;
    } catch (error) {
      console.error("Erro ao listar funcionários no Service:", error);
      throw new Error("Não foi possível carregar a lista de funcionários.");
    }
  }

  async getFuncionarioById(id: number) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birth: true,
        role: true,
        ativo: true,
        criado_em: true,
        departamento: true,
      },
    });

    if (!funcionario || !funcionario.ativo) {
      return null;
    }

    return funcionario;
  }

  async updateFuncionario(
    id: number,
    data: UpdateFuncionario,
    operadorId: number
  ): Promise<ServiceResponse<any>> {
    try {
      const funcionarioOriginal = await prisma.funcionarios.findUnique({
        where: { id },
      });

      if (!funcionarioOriginal || !funcionarioOriginal.ativo) {
        return {
          success: false,
          message: "Funcionário não encontrado.",
        };
      }

      if (data.email && data.email !== funcionarioOriginal.email) {
        const emailExiste = await prisma.funcionarios.findUnique({
          where: { email: data.email },
        });

        if (emailExiste) {
          return {
            success: false,
            message: "Este e-mail já está sendo utilizado.",
          };
        }
      }

      const updateData: Prisma.funcionariosUpdateInput = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        birth: data.birth, 
        role: data.role,
      };

      if (data.password) {
        if (data.password.length < 8) {
          return {
            success: false,
            message: "A senha deve possuir no mínimo 8 caracteres.",
          };
        }
        updateData.password = await bcrypt.hash(data.password, 10);
      }

      if (data.departamentoId) {
        const departamento = await prisma.departamento.findUnique({
          where: { id: String(data.departamentoId) }, 
        });

        if (!departamento) {
          return {
            success: false,
            message: "Departamento não encontrado.",
          };
        }
        
        updateData.departamento = {
          connect: { id: String(data.departamentoId) }
        };
      }

      const funcionarioAtualizado = await prisma.funcionarios.update({
        where: { id },
        data: updateData,
      });

      await prisma.auditLog.create({
        data: {
          funcionario_id: operadorId,
          acao: "ATUALIZAR_FUNCIONARIO",
          descricao: `Atualizou os dados do funcionário ID ${id}.`,
        },
      });

      const { password, ...funcionarioSemSenha } = funcionarioAtualizado;

      return {
        success: true,
        data: funcionarioSemSenha,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Erro interno do servidor.",
      };
    }
  }

  async deleteFuncionario(
    id: number,
    operadorId: number
  ): Promise<ServiceResponse<null>> {
    try {
      const funcionario = await prisma.funcionarios.findUnique({
        where: { id },
      });

      if (!funcionario) {
        return {
          success: false,
          message: "Funcionário não encontrado.",
        };
      }

      await prisma.funcionarios.update({
        where: { id },
        data: { ativo: false },
      });

      await prisma.auditLog.create({
        data: {
          funcionario_id: operadorId,
          acao: "DESATIVAR_FUNCIONARIO",
          descricao: `Desativou o funcionário ID ${id}.`,
        },
      });

      return { success: true };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Erro ao desativar funcionário.",
      };
    }
  }

  async login(email: string, password: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });

    if (!funcionario || !funcionario.ativo) {
      return {
        success: false,
        message: "Email ou senha inválidos.",
      };
    }

    const passwordMatch = await bcrypt.compare(password, funcionario.password);

    if (!passwordMatch) {
      return {
        success: false,
        message: "Email ou senha inválidos.",
      };
    }

    const token = jwt.sign(
      {
        id: funcionario.id,
        email: funcionario.email,
        role: funcionario.role,
      },
      SECRET_KEY,
      {
        expiresIn: "8h",
        algorithm: "HS256",
      }
    );

    await prisma.auditLog.create({
      data: {
        funcionario_id: funcionario.id,
        acao: "LOGIN",
        descricao: "Utilizador autenticado no sistema.",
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

  async solicitarRecuperacao(email: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });

    if (!funcionario || !funcionario.ativo) {
      return {
        success: false,
        message: "Processo concluído.",
      };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expira_em = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.tokens_recuperacao.deleteMany({
      where: { funcionario_id: funcionario.id },
    });

    await prisma.tokens_recuperacao.create({
      data: {
        funcionario_id: funcionario.id,
        token,
        expira_em,
      },
    });

    const link = `${process.env.FRONTEND_URL}/redefinir-password?token=${token}`;

    try {
      await transporter.sendMail({
        from: `"SGF" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Recuperação de conta - SGF",
        html: `
            <p>Olá.</p>
            <p>Clique no link abaixo para redefinir sua senha.</p>
            <a href="${link}">${link}</a>
            <p>Este link expira em 5 minutos.</p>
        `,
      });

      return {
        success: true,
        message: "E-mail enviado com sucesso.",
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Erro ao enviar o e-mail.",
      };
    }
  }

  async redefinirPassword(token: string, novaPassword: string) {
    const registro = await prisma.tokens_recuperacao.findUnique({
      where: { token },
    });

    if (!registro) {
      return {
        success: false,
        message: "Link inválido ou expirado.",
      };
    }

    if (registro.usado) {
      return {
        success: false,
        message: "Este link já foi utilizado.",
      };
    }

    if (registro.expira_em < new Date()) {
      return {
        success: false,
        message: "O link expirou.",
      };
    }

    if (novaPassword.length < 8) {
      return {
        success: false,
        message: "A senha deve possuir no mínimo 8 caracteres.",
      };
    }

    const hashedPassword = await bcrypt.hash(novaPassword, 10);

    await prisma.$transaction([
      prisma.funcionarios.update({
        where: { id: registro.funcionario_id },
        data: { password: hashedPassword },
      }),
      prisma.tokens_recuperacao.update({
        where: { token },
        data: { usado: true },
      }),
      prisma.auditLog.create({
        data: {
          funcionario_id: registro.funcionario_id,
          acao: "PASSWORD_REDEFINIDA",
          descricao: "A password foi redefinida utilizando o token de recuperação.",
        },
      }),
    ]);

    return {
      success: true,
      message: "Password redefinida com sucesso.",
    };
  }
async getPerfil(id: number) {
  const funcionario = await prisma.funcionarios.findUnique({
    where: { id },
    include: {
      departamento: true,
      projetos: {
        include: {
          projeto: true // Traz os dados reais do projeto (nome, status)
        }
      }
    }
  });

  if (!funcionario || !funcionario.ativo) {
    return null;
  }

  // extrai o objeto projeto de dentro da tabela pivô
  const projetos = funcionario.projetos?.map((pf: any) => pf.projeto).filter(Boolean) || [];

  return {
    id: funcionario.id,
    name: funcionario.name,
    email: funcionario.email,
    phone: funcionario.phone,
    birth: funcionario.birth,
    role: funcionario.role,
    departamento: funcionario.departamento?.nome || "Sem Departamento",
    
    // o filtro vai funcionar  com a constante  acima
    projetosConcluidos: projetos.filter((p: any) => p.status === "CONCLUIDO"),
    projetosEmAndamento: projetos.filter((p: any) => p.status === "EM_ANDAMENTO"),
  };
}

  async gerarRelatorioPDF(res: Response) {
    try {
      const funcionarios = await prisma.funcionarios.findMany({
        where: { ativo: true },
        orderBy: { name: "asc" },
        select: {
          name: true,
          email: true,
          phone: true,
          role: true,
        },
      });

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=relatorio_funcionarios.pdf");

      doc.pipe(res);

      doc
        .fontSize(22)
        .fillColor("#0B5ED7")
        .text("Sistema de Gestão de Funcionários", { align: "center" });

      doc.moveDown();

      doc
        .fontSize(14)
        .fillColor("#555")
        .text("Relatório Geral de Funcionários", { align: "center" });

      doc.moveDown(2);

      funcionarios.forEach((func, index) => {
        doc
          .font("Helvetica-Bold")
          .fontSize(12)
          .fillColor("black")
          .text(`${index + 1}. ${func.name}`);

        doc
          .font("Helvetica")
          .fontSize(10)
          .fillColor("gray")
          .text(`Email: ${func.email}`);

        doc.text(`Telefone: ${func.phone ?? "-"}`);
        doc.text(`Cargo: ${func.role}`);
        doc.moveDown();
      });

      doc.end();
    } catch (error) {
      console.error(error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Erro ao gerar relatório PDF.",
        });
      }
    }
  }
}
