"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const recuperacao_controller_1 = require("../../interface/controller/recuperacao.controller");
const router = (0, express_1.Router)();
const controller = new recuperacao_controller_1.RecuperacaoController();
router.post('/esqueci-senha', (req, res) => controller.solicitar(req, res));
router.post('/redefinir-senha', (req, res) => controller.redefinir(req, res));
exports.default = router;
