import { Request, Response } from 'express';
import { DepartamentoService } from '../../application/service/departamento.service';

const service = new DepartamentoService();

export class DepartamentoController {
  
  async listar(req: Request, res: Response) {
    try {
      const departamentos = await service.listar();
      res.json({ sucesso: true, data: departamentos });
    } catch (err: any) {
      res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }

  async criar(req: Request, res: Response) {
    try {
      const { nome } = req.body;
      if (!nome) {
        return res.status(400).json({ sucesso: false, mensagem: 'Nome é obrigatório' });
      }
      const departamento = await service.criar(nome);
      res.status(201).json({ sucesso: true, data: departamento });
    } catch (err: any) {
      res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }

  async atualizar(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { nome } = req.body;

      const departamento = await service.atualizar(id, nome);
      res.json({ sucesso: true, data: departamento });
    } catch (err: any) {
      res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }

  async remover(req: Request, res: Response) {
    try {
      const id = req.params.id as string;

      await service.remover(id);
      res.status(204).send();
    } catch (err: any) {
      res.status(400).json({ sucesso: false, mensagem: err.message });
    }
  }

  async buscarPorId(req: Request, res: Response) {
    try {
      const id = req.params.id as string;

      const departamento = await service.buscarPorId(id);
      if (!departamento) {
        return res.status(404).json({ sucesso: false, mensagem: 'Não encontrado' });
      }
      res.json({ sucesso: true, data: departamento });
    } catch (err: any) {
      res.status(500).json({ sucesso: false, mensagem: err.message });
    }
  }
}