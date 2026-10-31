"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tasksController = void 0;
const tasks_service_1 = require("../../application/services/tasks.service");
exports.tasksController = {
    async listar(req, res) {
        try {
            const tasks = await tasks_service_1.tasksService.listar();
            return res.json(tasks);
        }
        catch (error) {
            return res.status(500).json({ error: 'Erro ao listar tarefas' });
        }
    },
    async obterPorId(req, res) {
        try {
            const id = Number(req.params.id);
            const task = await tasks_service_1.tasksService.obterPorId(id);
            if (!task) {
                return res.status(404).json({ error: 'Tarefa não encontrada' });
            }
            return res.json(task);
        }
        catch (error) {
            return res.status(500).json({ error: 'Erro ao obter tarefa' });
        }
    },
    async criar(req, res) {
        try {
            const novaTask = await tasks_service_1.tasksService.criar(req.body);
            return res.status(201).json(novaTask);
        }
        catch (error) {
            return res.status(400).json({ error: 'Erro ao criar tarefa' });
        }
    },
    async actualizar(req, res) {
        try {
            const id = Number(req.params.id);
            const taskActualizada = await tasks_service_1.tasksService.actualizar(id, req.body);
            return res.json(taskActualizada);
        }
        catch (error) {
            return res.status(400).json({ error: 'Erro ao atualizar tarefa' });
        }
    },
    async eliminar(req, res) {
        try {
            const id = Number(req.params.id);
            await tasks_service_1.tasksService.eliminar(id);
            return res.status(204).send();
        }
        catch (error) {
            return res.status(400).json({ error: 'Erro ao eliminar tarefa' });
        }
    },
    async listarMinhas(req, res) {
        try {
            const usuarioId = String(req.utilizador.id);
            const tasks = await tasks_service_1.tasksService.listarPorFuncionario(usuarioId);
            return res.json(tasks);
        }
        catch (error) {
            return res.status(500).json({ error: 'Erro ao listar as tuas tarefas' });
        }
    },
};
