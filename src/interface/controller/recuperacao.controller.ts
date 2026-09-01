import { Request, Response } from 'express';
import { RecuperacaoService } from '../../application/services/recuperacao.service';

const recuperacaoService = new RecuperacaoService();

export class RecuperacaoController {
  // POST /recuperar-senha
  async solicitar(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ sucesso: false, mensagem: 'O e-mail é obrigatório.' });
      }

      const resultado = await recuperacaoService.forgotPassword(email);
      return res.json({ sucesso: true, ...resultado });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ sucesso: false, mensagem: 'Erro ao solicitar recuperação.' });
    }
  }

  // POST /redefinir-senha
  async redefinir(req: Request, res: Response) {
    try {
      const { token, novaSenha } = req.body;

if (!token || !novaSenha) {
  return res.status(400).json({ 
    sucesso: false, 
    mensagem: 'Token e nova senha são obrigatórios.' 
  });
}

      if (novaSenha.length < 6) {
        return res.status(400).json({ sucesso: false, mensagem: 'A senha deve ter no mínimo 6 caracteres.' });
      }

      const resultado = await recuperacaoService.redefinirSenha(token, novaSenha);
      return res.json({ sucesso: true, ...resultado });
    } catch (erro: any) {
      return res.status(400).json({ sucesso: false, mensagem: erro.message });
    }
  }
}