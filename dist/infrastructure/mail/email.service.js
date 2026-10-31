"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});
class MailService {
    static async enviarRecuperacaoSenha(destinatario, token) {
        const link = `${process.env.FRONTEND_URL}/redefinir-senha?token=${token}`;
        await transporter.sendMail({
            from: `"SGF" <${process.env.SMTP_USER}>`,
            to: destinatario,
            subject: 'Recuperação de senha - SGF',
            html: `
        <p>Foi solicitada a recuperação de senha da tua conta.</p>
        <p>Clica no link abaixo para definires uma nova senha (válido por 1 hora):</p>
        <p><a href="${link}">${link}</a></p>
        <p>Se não foste tu, ignora este email.</p>
      `,
        });
    }
}
exports.MailService = MailService;
