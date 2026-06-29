
//import { PrismaClient } from "../../generated/prisma/client";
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

  async createFuncionario(data: CreateFuncionario) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    return await prisma.funcionarios.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone,
        birth: data.birth
      },
    });
  }

  async register(data: CreateFuncionario) {
    return await this.createFuncionario(data);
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

  async updateFuncionario(id: number, data: { name?: string; email?: string; phone?: string, birth?: string  }) {
    return await prisma.funcionarios.update({
      where: { id },
      data,
    });
  }

  async deleteFuncionario(id: number) {
    return await prisma.funcionarios.delete({
      where: { id },
    });
  }

  async login(email: string, password: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });

    if (!funcionario) throw new Error('Email ou senha inválidos.');

    const passwordMatch = await bcrypt.compare(password, funcionario.password);
    if (!passwordMatch) throw new Error('Email ou senha inválidos.');

    const token = jwt.sign(
      {
        id: funcionario.id,
        email: funcionario.email,
        role: (funcionario as any).role,
      },
      SECRET_KEY,
      { expiresIn: '8h' }
    );

    return {
      funcionario: {
        id: funcionario.id,
        name: funcionario.name,
        email: funcionario.email,
        role: (funcionario as any).role,
      },
      token,
    };
  }

  async solicitarRecuperacao(email: string) {
    const funcionario = await prisma.funcionarios.findUnique({
      where: { email },
    });

    if (!funcionario) return;

    const token = crypto.randomBytes(32).toString('hex');
    const expira_em = new Date(Date.now() + 60 * 60 * 1000);

    await (prisma as any).tokens_recuperacao.upsert({
      where: { funcionario_id: funcionario.id },
      update: { token, expira_em, usado: false },
      create: { funcionario_id: funcionario.id, token, expira_em },
    });

    const link = `${process.env.FRONTEND_URL}/redefinir-password?token=${token}`;

    await transporter.sendMail({
      from: `"SGF" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Recuperação de conta — SGF',
      html: `
        <p>Olá, <strong>${funcionario.name}</strong>.</p>
        <p>Clique no link abaixo para redefinir a sua password. O link é válido por <strong>1 hora</strong>.</p>
        <p><a href="${link}">${link}</a></p>
        <p>Se não solicitou esta recuperação, ignore este email.</p>
      `,
    });
  }

  async redefinirPassword(token: string, novaPassword: string) {
  const registro = await (prisma as any).tokens_recuperacao.findUnique({
      where: { token },
    });

    if (!registro)                       throw new Error('Link inválido ou expirado.');
    if (registro.usado)                  throw new Error('Este link já foi utilizado.');
    if (registro.expira_em < new Date()) throw new Error('O link expirou. Solicite um novo.');

    const hashedPassword = await bcrypt.hash(novaPassword, 10);

    await prisma.funcionarios.update({
      where: { id: registro.funcionario_id },
      data: { password: hashedPassword },
    });

   await (prisma as any).tokens_recuperacao.update({
      where: { token },
      data: { usado: true },
    });
  }
}