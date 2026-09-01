import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export class MailService {
  static async enviarRecuperacaoSenha(destinatario: string, token: string) {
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