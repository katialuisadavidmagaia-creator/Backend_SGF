import { Request, Response } from 'express';
import { FuncionarioService } from '../../application/services/funcionarios.service';
import { PrismaClient } from '@prisma/client';
import { t } from '../../config/i18n';

const prisma = new PrismaClient();
const service = new FuncionarioService();

export class FuncionarioController {

  async descarregarRelatorio(req: Request, res: Response) {
    try {
      await service.gerarRelatorioPDF(res);
    } catch (err: any) {
      return res.status(500).json({
        sucesso: false,
        mensagem: err.message || t('report.pdfGenerateError'),
      });
    }
  }

  async createFuncionario(req: Request, res: Response) {
    try {
      const {
        name,
        email,
        senha,
        password,
        confirmSenha,
        phone,
        birth,
      } = req.body;

      const senhaFinal = senha || password;

      if (!name || !email || !senhaFinal) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('employee.requiredFields'),
        });
      }

      if (confirmSenha && senhaFinal !== confirmSenha) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('employee.passwordMismatch'),
        });
      }

      // Cadastro público: não precisa de token
      const resultado = await service.createFuncionario({
        name,
        email,
        password: senhaFinal, // Mapeado corretamente para a propriedade password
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
        mensagem: t('employee.created'),
        data: resultado.data,
      });

    } catch (err: any) {
      console.error('Erro ao criar funcionário:', err);

      return res.status(500).json({
        sucesso: false,
        mensagem: err.message || t('errors.internalServer'),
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
        mensagem: err.message || t('employee.listLoadError'),
      });
    }
  }

  async getFuncionarioById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('employee.invalidId'),
        });
      }

      const funcionario = await service.getFuncionarioById(id);

      if (!funcionario) {
        return res.status(404).json({
          sucesso: false,
          mensagem: t('employee.notFound'),
        });
      }

      return res.status(200).json({
        sucesso: true,
        data: funcionario,
      });

    } catch (err: any) {
      return res.status(500).json({
        sucesso: false,
        mensagem: err.message || t('errors.internalServer'),
      });
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).utilizador?.id;

      if (!userId || isNaN(Number(userId))) {
        return res.status(401).json({
          sucesso: false,
          mensagem: t('errors.unauthorized'),
        });
      }

      const user = await prisma.funcionario.findUnique({
        where: {
          id: Number(userId),
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          departamento: {
            select: {
              id: true,
              nome: true,
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({
          sucesso: false,
          mensagem: t('employee.notFound'),
        });
      }

      return res.status(200).json({
        sucesso: true,
        data: user,
      });

    } catch (error: any) {
      console.error('Erro ao buscar perfil:', error);

      return res.status(500).json({
        sucesso: false,
        mensagem: error.message || t('errors.internalServer'),
      });
    }
  }

  async updateFuncionario(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('employee.invalidId'),
        });
      }

      const operadorId = (req as any).utilizador?.id;

      const {
        name,
        email,
        phone,
        birth,
        role,
        password,
        departamentoId,
      } = req.body;

      // Apenas atualiza campos enviados
      const dadosAtualizacao: Record<string, any> = {};

      if (name !== undefined) {
        dadosAtualizacao.name = name;
      }

      if (email !== undefined) {
        dadosAtualizacao.email = email;
      }

      if (phone !== undefined) {
        dadosAtualizacao.phone = phone;
      }

      if (birth !== undefined) {
        dadosAtualizacao.birth = birth;
      }

      if (role !== undefined) {
        dadosAtualizacao.role = role;
      }

      if (departamentoId !== undefined) {
        // Se for string vazia ou null, define como null, caso contrário garante a conversão
        dadosAtualizacao.departamentoId = departamentoId ? Number(departamentoId) : null;
      }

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
          mensagem: resultado.message,
        });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: t('employee.updated'),
        data: resultado.data,
      });

    } catch (err: any) {
      console.error('Erro ao atualizar funcionário:', err);

      return res.status(500).json({
        sucesso: false,
        mensagem: err.message || t('errors.internalServer'),
      });
    }
  }

  async deleteFuncionario(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('employee.invalidId'),
        });
      }

      const operadorId = (req as any).utilizador?.id;

      const resultado = await service.deleteFuncionario(
        id,
        operadorId as number
      );

      if (!resultado.success) {
        return res.status(400).json({
          sucesso: false,
          mensagem: resultado.message,
        });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: t('employee.deleted'),
      });

    } catch (err: any) {
      return res.status(400).json({
        sucesso: false,
        mensagem: err.message || t('employee.deleteError'),
      });
    }
  }

  // Autenticação & Segurança

  async login(req: Request, res: Response) {
    try {
      const { email, senha, password } = req.body;

      const senhaFinal = senha || password;

      if (!email || !senhaFinal) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('auth.emailAndPasswordRequired'),
        });
      }

      const resultado = await service.login(
        email,
        senhaFinal
      );

      if (!resultado.success) {
        return res.status(401).json({
          sucesso: false,
          mensagem: resultado.message,
        });
      }

      return res.status(200).json({
        sucesso: true,
        ...resultado.data,
      });

    } catch (err: any) {
      console.error('ERRO NO LOGIN:', err);

      return res.status(500).json({
        sucesso: false,
        mensagem:
          err.message || t('errors.internalServer'),
      });
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('auth.emailRequired'),
        });
      }

      const resultado = await service.forgotPassword(email);

      if (!resultado.success) {
        return res.status(400).json({
          sucesso: false,
          mensagem: resultado.message,
        });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: resultado.message,
      });

    } catch (err: any) {
      return res.status(500).json({
        sucesso: false,
        mensagem: err.message || t('errors.internalServer'),
      });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const {
        token,
        novaPassword,
      } = req.body;

      if (!token || !novaPassword) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('validation.tokenAndPasswordRequired'),
        });
      }

      if (novaPassword.length < 8) {
        return res.status(400).json({
          sucesso: false,
          mensagem: t('password.minLength'),
        });
      }

      const resultado = await service.resetPassword(
        token,
        novaPassword
      );

      if (!resultado.success) {
        return res.status(400).json({
          sucesso: false,
          mensagem: resultado.message,
        });
      }

      return res.status(200).json({
        sucesso: true,
        mensagem: resultado.message,
      });

    } catch (err: any) {
      return res.status(400).json({
        sucesso: false,
        mensagem: err.message || t('errors.operationFailed'),
      });
    }
  }
}