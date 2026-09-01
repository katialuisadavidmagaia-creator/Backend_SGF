import { Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service';
import { UnauthorizedError } from '../../shared/errors/exceptions';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  registar = async (req: Request, res: Response) => {
    const utilizador = await this.authService.registar(req.body);
    return res.status(201).json({ sucesso: true, dados: utilizador });
  };

  login = async (req: Request, res: Response) => {
    const resultado = await this.authService.login(req.body);
    return res.status(200).json({ sucesso: true, dados: resultado });
  };

  esqueciSenha = async (req: Request, res: Response) => {
    await this.authService.esqueciSenha(req.body);
    return res.status(200).json({
      sucesso: true,
      mensagem: 'Se o email existir, receberás instruções de recuperação',
    });
  };

  redefinirSenha = async (req: Request, res: Response) => {
    await this.authService.redefinirSenha(req.body);
    return res.status(200).json({ sucesso: true, mensagem: 'Senha redefinida com sucesso' });
  };

  perfil = async (req: Request, res: Response) => {
    if (!(req as any).utilizador) throw new UnauthorizedError();
    const utilizador = await this.authService.perfil((req as any).utilizador.id);
    return res.status(200).json({ sucesso: true, dados: utilizador });
  };
}