import { Request, Response } from 'express';
import { FuncionarioService } from '../../application/services/funcionarios.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const service = new FuncionarioService();

export class FuncionarioController {

  async descarregarRelatorio(req: Request, res: Response) {
    try {
      await service.gerarRelatorioPDF(res);
    } catch (err: any) {
      return res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }

 async createFuncionario(req: Request, res: Response) {
  try {
    const { name, email, password, confirmPassword, phone, birth } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Nome, email e password são obrigatórios.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'As senhas não coincidem.',
      });
    }

    // Cadastro público: não precisa de token
    const resultado = await service.createFuncionario({
      name,
      email,
      password,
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
      mensagem: 'Funcionário criado com sucesso.',
      data: resultado.data,
    });

  } catch (err: any) {
    console.error('Erro ao criar funcionário:', err);

    return res.status(500).json({
      sucesso: false,
      mensagem: err.message,
    });
  }
}
  async listAllFuncionario(req: Request, res: Response) {
    try {
      const funcionarios = await service.listAllFuncionarios();

      return res.status(200).json({
        sucesso: true,
        data: funcionarios,
      });
    } catch (err: any) {
      console.error('Erro na rota listAllFuncionario:', err);
      return res.status(500).json({
        sucesso: false,
        mensagem: err.message,
      });
    }
  }

  async getFuncionarioById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ sucesso: false, mensagem: 'ID do funcionário é inválido.' });
      }

      const funcionario = await service.getFuncionarioById(id);
      if (!funcionario) {
        return res.status(404).json({ sucesso: false, mensagem: 'Funcionário não encontrado.' });
      }
      return res.status(200).json({ sucesso: true, data: funcionario });
    } catch (err: any) {
      return res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }

async getProfile(req: Request, res: Response) {
  try {
    const userId = (req as any).utilizador?.id;
 
    if (!userId || isNaN(Number(userId))) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Não autorizado. Token ausente ou inválido.',
      });
    }
 
    const user = await prisma.funcionario.findUnique({
      where: { id: Number(userId) },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        departamento: {          // <-- ACRESCENTAR (confirma o nome do relacionamento no teu schema)
          select: { id: true, nome: true },
        },
      },
    });
 
    if (!user) {
      return res.status(404).json({
        sucesso: false,
        mensagem: 'Funcionário não encontrado.', // <-- também uniformizei a mensagem
      });
    }
 
    return res.status(200).json({
      sucesso: true,
      data: user,
    });
  } catch (error: any) {
    console.error('Erro ao buscar perfil:', error);
    return res.status(500).json({ sucesso: false, mensagem: error.message });
  }
}


async updateFuncionario(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'ID do funcionário é inválido.'
      });
    }

    const operadorId = (req as any).utilizador?.id;

    const { name, email, phone, birth, role, password } = req.body;

    // Apenas atualiza campos enviados
    const dadosAtualizacao: Record<string, any> = {};

    if (name !== undefined) dadosAtualizacao.name = name;
    if (email !== undefined) dadosAtualizacao.email = email;
    if (phone !== undefined) dadosAtualizacao.phone = phone;
    if (birth !== undefined) dadosAtualizacao.birth = birth;
    if (role !== undefined) dadosAtualizacao.role = role;

    // Só altera password se vier preenchida
    if (password) {
      dadosAtualizacao.password = password;
    }

    const resultado = await service.updateFuncionario(
      id,
      dadosAtualizacao,
      operadorId as number
    );

    if (!resultado.success) {
      return res.status(400).json({
        sucesso: false,
        mensagem: resultado.message
      });
    }

    return res.status(200).json({
      sucesso: true,
      mensagem: 'Funcionário atualizado com sucesso.',
      data: resultado.data
    });

  } catch (err: any) {
    console.error('Erro ao atualizar funcionário:', err);

    return res.status(500).json({
      sucesso: false,
      mensagem: err.message
    });
  }
}

  async deleteFuncionario(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ sucesso: false, mensagem: 'ID do funcionário é inválido.' });
      }

     const operadorId = (req as any).utilizador?.id;

      const resultado = await service.deleteFuncionario(id, operadorId as number);

      if (!resultado.success) {
        return res.status(400).json({ sucesso: false, mensagem: resultado.message });
      }

      return res.status(200).json({ sucesso: true, mensagem: 'Funcionário eliminado com sucesso.' });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }

  // Autenticação & Segurança

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ sucesso: false, mensagem: 'Email e password são obrigatórios.' });
      }

      const resultado = await service.login(email, password);

      if (!resultado.success) {
        return res.status(401).json({ sucesso: false, mensagem: resultado.message });
      }

      return res.status(200).json({ sucesso: true, ...resultado.data });
    } catch (err: any) {
      return res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ sucesso: false, mensagem: 'O email é obrigatório.' });
      }

      const resultado = await service.forgotPassword(email);
      return res.status(200).json({
        sucesso: resultado.success,
        mensagem: resultado.success
          ? 'Se este email estiver registado, receberá um link de recuperação em breve.'
          : resultado.message,
      });
    } catch {
      return res.status(500).json({ sucesso: false, mensagem: 'Erro interno. Tente novamente.' });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { token, novaPassword } = req.body;
      if (!token || !novaPassword) {
        return res.status(400).json({ sucesso: false, mensagem: 'Token e nova password são obrigatórios.' });
      }
      if (novaPassword.length < 8) {
        return res.status(400).json({ sucesso: false, mensagem: 'A password deve ter pelo menos 8 caracteres.' });
      }

      const resultado = await service.resetPassword(token, novaPassword);

      if (!resultado.success) {
        return res.status(400).json({ sucesso: false, mensagem: resultado.message });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: resultado.message,
      });
    } catch (err: any) {
      return res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }
}