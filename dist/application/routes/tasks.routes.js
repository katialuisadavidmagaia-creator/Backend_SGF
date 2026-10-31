"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const tasks_controller_1 = require("../../interface/controller/tasks.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const tasksRouter = (0, express_1.Router)();
// Adicionar autenticar a todas as rotas
tasksRouter.use(auth_middleware_1.autenticar);
tasksRouter.get('/minhas', tasks_controller_1.tasksController.listarMinhas);
tasksRouter.get('/', tasks_controller_1.tasksController.listar);
tasksRouter.get('/:id', tasks_controller_1.tasksController.obterPorId);
tasksRouter.post('/', tasks_controller_1.tasksController.criar);
tasksRouter.put('/:id', tasks_controller_1.tasksController.actualizar);
tasksRouter.delete('/:id', tasks_controller_1.tasksController.eliminar);
exports.default = tasksRouter;
