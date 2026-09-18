
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import router from './application/routes/api';

import departamentoRoutes from './application/routes/departamento.routes';
import departamentosPublicRoutes from './application/routes/departamentos.public.routes';

import projetoRoutes from './application/routes/projeto.routes';
import relatorioRoutes from './application/routes/relatorio.routes';

import { errorHandler } from './application/middleware/errorHandler';

dotenv.config();

const app = express();

// =====================================================
// CORS
// =====================================================

app.use(
  cors({
    origin: '*',
    methods: [
      'GET',
      'POST',
      'PUT',
      'DELETE',
      'PATCH',
      'OPTIONS',
    ],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
    ],
  })
);

app.set('trust proxy', 1);

// =====================================================
// MIDDLEWARES
// =====================================================

app.use(express.json());

// =====================================================
// ROTAS DE AUTENTICAÇÃO / FUNCIONÁRIOS
// =====================================================

app.use('/api', router);

// =====================================================
// DEPARTAMENTOS
// =====================================================

// ROTA PÚBLICA
// Não exige token
app.use(
  '/api/departamentos/publicos',
  departamentosPublicRoutes
);

// ROTAS PROTEGIDAS
app.use(
  '/api/departamentos',
  departamentoRoutes
);

// =====================================================
// PROJETOS
// =====================================================

app.use(
  '/api/projetos',
  projetoRoutes
);

// =====================================================
// RELATÓRIOS
// =====================================================

app.use(
  '/api/relatorios',
  relatorioRoutes
);

// =====================================================
// HEALTH CHECK
// =====================================================

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
  });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use(errorHandler);

// =====================================================
// SERVER
// =====================================================

const PORT = process.env.PORT || 4003;

const server = app.listen(PORT, () => {
  console.log(`APP listening on port: ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`API: http://localhost:${PORT}/api`);
});

server.timeout = 120000;

export { app };
