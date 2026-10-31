import { Request, Response } from 'express';
import { tasksService } from '../../application/services/tasks.service';

export const tasksController = {
  async listar(req: Request, res: Response) {
    try {
      const tasks = await tasksService.listar();
      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao listar tarefas' });
    }
  },

  async obterPorId(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const task = await tasksService.obterPorId(id);
      if (!task) {
        return res.status(404).json({ error: 'Tarefa não encontrada' });
      }
      return res.json(task);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao obter tarefa' });
    }
  },

  async criar(req: Request, res: Response) {
    try {
      const novaTask = await tasksService.criar(req.body);
      return res.status(201).json(novaTask);
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao criar tarefa' });
    }
  },

  async actualizar(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const taskActualizada = await tasksService.actualizar(id, req.body);
      return res.json(taskActualizada);
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao atualizar tarefa' });
    }
  },

  async eliminar(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await tasksService.eliminar(id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao eliminar tarefa' });
    }
  },
  async listarMinhas(req: Request, res: Response) {
  try {
    const usuarioId = String((req as any).utilizador.id);
    const tasks = await tasksService.listarPorFuncionario(usuarioId);
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao listar as tuas tarefas' });
  }
},
};

