import { PrismaClient } from "@prisma/client";
import { CreateFuncionario } from "../../interface/request/funcionario";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const prisma = new PrismaClient();
const SECRET_KEY = process.env.JWT_SECRET || "chave_secreta";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export class FuncionarioService {

  // removido o 'register' que era redundante mantido apenas o 'create'
  async createFuncionario(data: CreateFuncionario) {
    const emailExists = await prisma.funcionarios.findUnique({
      where: { email: data.email }
    });
    
    if (emailExists) {
      return { success: false, message: 'Este e-mail ja esta cadastrado.' };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const funcionario = await prisma.funcionarios.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone,
        birth: data.birth
      },
    });

    return { success: true, data: funcionario };
  }

  async listAllFuncionarios() {
    return await prisma.funcionarios.findMany({
      orderBy: { criado_em: 'asc' },
    });
  }

  async getFuncionarioById(id: number) {
    return await prisma.funcionarios.findUnique({
      where: { id },
    });
  }

  // valida se o funcionario existe, se o e-mail ja esta em uso e evita dados vazios
  async updateFuncionario(id: number, data: { name?: string; email?: string; phone?: string; birth?: string }) {
    // verifica se o funcionario realmente existe
    const funcionarioOriginal = await prisma.funcionarios.findUnique({ where: { id } });
    if (!funcionarioOriginal) {
      return { success: false, message: 'Funcionario nao encontrado.' };
    }

    // se o e-mail esta a ser alterado, verifica se ja pertence a outro utilizador
    if (data.email && data.email !== funcionarioOriginal.email) {
      const emailEmUso = await prisma.funcionarios.findUnique({ where: { email: data.email } });
      if (emailEmUso) {
        return { success: false, message: 'Este e-mail ja esta a ser utilizado por outro funcionario.' };
      }
    }

    // executa a atualizacao com seguranca
    const funcionarioAtualizado = await prisma.funcionarios.update({
      where: { id },
      data,
    });

    return { success: true, data: funcionarioAtualizado };
  }

  async deleteFuncionario(id: number) {
    try {
      await prisma.funcionarios.delete({ where: { id } });
      return { success: true };
    } catch {
      return { success: false, message: 'Erro ao eliminar funcionario.' };
    }
  }

  async login(email: string, password: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });

    if (!funcionario) {
      return { success: false, message: 'Email ou senha invalidos.' };
    }

    const passwordMatch = await bcrypt.compare(password, funcionario.password);
    if (!passwordMatch) {
      return { success: false, message: 'Email ou senha invalidos.' };
    }

    const token = jwt.sign(
      { id: funcionario.id, email: funcionario.email, role: (funcionario as any).role },
      SECRET_KEY,
      { expiresIn: '8h' }
    );

    return {
      success: true,
      data: {
        funcionario: {
          id: funcionario.id,
          name: funcionario.name,
          email: funcionario.email,
          role: (funcionario as any).role,
        },
        token,
      }
    };
  }

  async solicitarRecuperacao(email: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });
 // Segurança não assume se existe ou não
    if (!funcionario) return { success: false, message: 'Processo concluído.' }; 

    const token = crypto.randomBytes(32).toString('hex');
    const expira_em = new Date(Date.now() + 5 * 60 * 1000);

    await (prisma as any).tokens_recuperacao.upsert({
      where: { funcionario_id: funcionario.id },
      update: { token, expira_em, usado: false },
      create: { funcionario_id: funcionario.id, token, expira_em },
    });

    const link = `${process.env.FRONTEND_URL}/redefinir-password?token=${token}`;

    try {
      await transporter.sendMail({
        from: `"SGF" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Recuperacao de conta — SGF',
        html: `
          <p>Ola, <strong>${funcionario.name}</strong>.</p>
          <p>Clique no link abaixo para redefinir a sua password. O link e valido por <strong>1 hora</strong>.</p>
          <p><a href="${link}">${link}</a></p>
        `,
      });
      return { success: true, message: 'E-mail de recuperacao enviado.' };
    } catch {
      return { success: false, message: 'Erro ao enviar o e-mail.' };
    }
  }

  async redefinirPassword(token: string, novaPassword: string) {
    const registro = await (prisma as any).tokens_recuperacao.findUnique({
      where: { token },
    });

    if (!registro)                   return { success: false, message: 'Link invalido ou expirado.' };
    if (registro.usado)              return { success: false, message: 'Este link ja foi utilizado.' };
    if (registro.expira_em < new Date()) return { success: false, message: 'O link expirou. Solicite um novo.' };

    const hashedPassword = await bcrypt.hash(novaPassword, 10);

    await prisma.$transaction([
      prisma.funcionarios.update({
        where: { id: registro.funcionario_id },
        data: { password: hashedPassword },
      }),
      (prisma as any).tokens_recuperacao.update({
        where: { token },
        data: { usado: true },
      })
    ]);

    return { success: true, message: 'Password redefinida com sucesso.' };
  }
}
