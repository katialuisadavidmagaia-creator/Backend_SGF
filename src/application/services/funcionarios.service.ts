import { prisma } from "../../config/database";
import { CreateFuncionario } from "../../interface/request/funcionario";
import { Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import { Prisma, Role as RoleEnum } from "@prisma/client";


if (!process.env.JWT_SECRET) {
  throw new Error("CRITICAL: JWT_SECRET environment variable is missing!");
}

const SECRET_KEY = process.env.JWT_SECRET;


const transporter = nodemailer.createTransport({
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

interface ServiceResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface UpdateFuncionario {

  name?: string;
  email?: string;
  phone?: string;
  birth?: Date | string;
  role?: RoleEnum | string;
  password?:string;
}



export class FuncionarioService {


  async buscarPorId(id: number) {
    const funcionario = await prisma.funcionario.findUnique({
      where: { id },
      
    });

    if (!funcionario) {
      throw new Error('Funcionário não encontrado');
    }

    return funcionario;
  
}
  async createFuncionario(
    data: CreateFuncionario,
    operadorId?: any
  ): Promise<ServiceResponse<any>> {
    try {
     const idDoOperador = operadorId ? Number(operadorId) : null;
const emailExists = await prisma.funcionario.findUnique({
  where: {
    email: data.email.trim().toLowerCase(),
  },
});
   
      if (emailExists) {
        return { success: false, message: "Este e-mail já está cadastrado." };
      }

      if (data.password.length < 8) {
        return {
          success: false,
          message: "A senha deve possuir no mínimo 8 caracteres.",
        };
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);

      const funcionario = await prisma.funcionario.create({
  data: {
    name: data.name,
    email: data.email.trim().toLowerCase(),
    password: hashedPassword,
    phone: data.phone,
    birth: data.birth,
    perfil: "USER",
  }, 
});

const possuiOperadorValido =
  idDoOperador !== null &&
  !isNaN(idDoOperador) &&
  idDoOperador > 0;      await prisma.auditLog.create({
        data: {
          funcionarioId: possuiOperadorValido ? idDoOperador : funcionario.id,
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
    } catch (error: any) {
      console.error(error);
      return {
        success: false,
        message: error?.message || "Erro interno do servidor.",
      };
    }
  }

  async listAllFuncionarios(): Promise<any> {
    try {
      const funcionarios = await prisma.funcionario.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          birth: true,
          role: true,
          ativo: true,
          criadoEm: true,
      
        },
      });
      return funcionarios;
    } catch (error) {
      console.error("Erro ao listar funcionários no Service:", error);
      throw new Error("Não foi possível carregar a lista de funcionários.");
    }
  }

  async getFuncionarioById(id: number) {
    const funcionario = await prisma.funcionario.findUnique({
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
      const funcionarioOriginal = await prisma.funcionario.findUnique({
        where: { id },
      });

      if (!funcionarioOriginal || !funcionarioOriginal.ativo) {
        return {
          success: false,
          message: "Funcionário não encontrado.",
        };
      }

      if (data.email && data.email !== funcionarioOriginal.email) {
        const emailExiste = await prisma.funcionario.findUnique({
          where: { email: data.email },
        });

        if (emailExiste) {
          return {
            success: false,
            message: "Este e-mail já está sendo utilizado.",
          };
        }
      }

      const updateData: Prisma.FuncionarioUpdateInput = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        birth: data.birth ? String(data.birth) : undefined,
        role: data.role ? (data.role as RoleEnum) : undefined,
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

      const funcionarioAtualizado = await prisma.funcionario.update({
        where: { id },
        data: updateData,
      });

      await prisma.auditLog.create({
        data: {
          funcionarioId: operadorId,
          acao: "ATUALIZAR_FUNCIONARIO",
          descricao: `Atualizou os dados do funcionário ID ${id}.`,
        },
      });

      const { password, ...funcionarioSemSenha } = funcionarioAtualizado;

      return {
        success: true,
        data: funcionarioSemSenha,
      };
    } catch (error: any) {
      console.error(error);
      return {
        success: false,
        message: error?.message || "Erro interno do servidor.",
      };
    }
  }

  async deleteFuncionario(
    id: number,
    operadorId: number
  ): Promise<ServiceResponse<null>> {
    try {
      const funcionario = await prisma.funcionario.findUnique({
        where: { id },
      });

      if (!funcionario) {
        return {
          success: false,
          message: "Funcionário não encontrado.",
        };
      }

      await prisma.funcionario.update({
        where: { id },
        data: { ativo: false },
      });

      await prisma.auditLog.create({
        data: {
          funcionarioId: operadorId,
          acao: "DESATIVAR_FUNCIONARIO",
          descricao: `Desativou o funcionário ID ${id}.`,
        },
      });

      return { success: true };
    } catch (error: any) {
      console.error(error);
      return {
        success: false,
        message: error?.message || "Erro ao desativar funcionário.",
      };
    }
  }
async login(email: string, password: string) {
  try {
    console.log('[LOGIN] email recebido:', email);
    const funcionario = await prisma.funcionario.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    console.log('[LOGIN] funcionario encontrado:', funcionario ? funcionario.email : null);

    if (!funcionario) {
      return { success: false, message: "Email ou senha inválidos." };
    }

    console.log('[LOGIN] ativo:', funcionario.ativo);
    if (!funcionario.ativo) {
      return { success: false, message: "Funcionário desativado." };
    }

    const passwordMatch = await bcrypt.compare(password, funcionario.password);
    console.log('[LOGIN] password válida:', passwordMatch);
    if (!passwordMatch) {
      return { success: false, message: "Email ou senha inválidos." };
    }
    

    const token = jwt.sign(
      {
        id: funcionario.id,
        email: funcionario.email,
        role: funcionario.role,
      },
      SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    await prisma.auditLog.create({
      data: {
        funcionarioId: funcionario.id,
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
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Erro interno do servidor.",
    };
  }
}

  async forgotPassword(email: string) {
    const funcionario = await prisma.funcionario.findUnique({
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

    await prisma.tokenRecuperacao.deleteMany({
      where: { funcionarioId: funcionario.id },
    });

    await prisma.tokenRecuperacao.create({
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
    }catch (error: any) {
  console.error("Erro ao enviar e-mail:", error);

  return {
    success: false,
    message: error.message,
  };
}
  }

  async resetPassword(token: string, novaPassword: string) {
    const registro = await prisma.tokenRecuperacao.findUnique({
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

    if (registro.expiraEm < new Date()) {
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
      prisma.funcionario.update({
        where: { id: registro.funcionarioId },
        data: { password: hashedPassword },
      }),
      prisma.tokenRecuperacao.update({
        where: { token },
        data: { usado: true },
      }),
      prisma.auditLog.create({
        data: {
          funcionarioId: registro.funcionarioId,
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
    const funcionario = await prisma.funcionario.findUnique({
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

    const projetos =
      funcionario.projetos?.map((pf: any) => pf.projeto).filter(Boolean) || [];

    return {
      id: funcionario.id,
      name: funcionario.name,
      email: funcionario.email,
      phone: funcionario.phone,
      birth: funcionario.birth,
      role: funcionario.role,
      departamento: "Sem Departamento",
      projetosConcluidos: projetos.filter((p: any) => p.status === "CONCLUIDO"),
      projetosEmAndamento: projetos.filter((p: any) => p.status === "EM_ANDAMENTO"),
    };
  }

  async gerarRelatorioPDF(res: Response) {
    try {
      const funcionarios = await prisma.funcionario.findMany({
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
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=relatorio_funcionarios.pdf"
      );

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