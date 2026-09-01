import { Router } from 'express';
import { AuthController } from '../../interface/controller/auth.controller';
import { AuthService } from '../services/auth.service';
import { PrismaUtilizadorRepository } from '../../infrastructure/repositories/prismaUtilizadorRepository';
import { validate } from '../middleware/validate';
import { autenticar } from '../middleware/auth.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../dto/auth.DTO';

const utilizadorRepository = new PrismaUtilizadorRepository();
const authService = new AuthService(utilizadorRepository);
const authController = new AuthController(authService);

const router = Router();

router.post('/registar', validate(registerSchema), asyncHandler(authController.registar));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.post('/esqueci-senha', validate(forgotPasswordSchema), asyncHandler(authController.esqueciSenha));
router.post('/redefinir-senha', validate(resetPasswordSchema), asyncHandler(authController.redefinirSenha));
router.get('/perfil', autenticar, asyncHandler(authController.perfil));

export default router;