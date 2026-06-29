import { Request, Response } from 'express';
import { FuncionarioService } from '../../application/service/funcionarios';

const service = new FuncionarioService();

export class FuncionarioController {


  async createFuncionario(req: Request, res: Response) {
    try {
      const funcionario = await service.register(req.body);
      return res.status(201).json({ sucesso: true, data: funcionario });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }


  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ sucesso: false, mensagem: 'Email e password são obrigatórios.' });
      }
      const resultado = await service.login(email, password);
      return res.status(200).json({ sucesso: true, ...resultado });
    } catch (err: any) {
      return res.status(401).json({ sucesso: false, mensagem: err.message });
    }
  }


  async listAllFuncionario(req: Request, res: Response) {
    try {
      const funcionarios = await service.listAllFuncionarios();
      return res.status(200).json({ sucesso: true, data: funcionarios });
    } catch (err: any) {
      return res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }


  async getFuncionarioById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const funcionario = await service.getFuncionarioById(id);
      if (!funcionario) {
        return res.status(404).json({ sucesso: false, mensagem: 'Funcionário não encontrado.' });
      }
      return res.status(200).json({ sucesso: true, data: funcionario });
    } catch (err: any) {
      return res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }


  async updateFuncionario(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { name, email, phone, birth } = req.body;
      const atualizado = await service.updateFuncionario(id, { name, email, phone, birth });
      return res.status(200).json({ sucesso: true, data: atualizado });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }


  async deleteFuncionario(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await service.deleteFuncionario(id);
      return res.status(200).json({ sucesso: true, mensagem: 'Funcionário eliminado com sucesso.' });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }

  async solicitarRecuperacao(req: Request, res: Response) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ sucesso: false, mensagem: 'O email é obrigatório.' });
      }
      await service.solicitarRecuperacao(email);
      return res.status(200).json({
        sucesso: true,
        mensagem: 'Se este email estiver registado, receberá um link de recuperação em breve.',
      });
    } catch {
      return res.status(500).json({ sucesso: false, mensagem: 'Erro interno. Tente novamente.' });
    }
  }

  
  async redefinirPassword(req: Request, res: Response) {
    try {
      const { token, novaPassword } = req.body;
      if (!token || !novaPassword) {
        return res.status(400).json({ sucesso: false, mensagem: 'Token e nova password são obrigatórios.' });
      }
      if (novaPassword.length < 6) {
        return res.status(400).json({ sucesso: false, mensagem: 'A password deve ter pelo menos 6 caracteres.' });
      }
      await service.redefinirPassword(token, novaPassword);
      return res.status(200).json({
        sucesso: true,
        mensagem: 'Password redefinida com sucesso. Pode fazer login agora.',
      });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }
}