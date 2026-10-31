import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { register } from "./infrastructure/monitoring/metrics";
import router from './application/routes/api.js';
import departamentoRoutes from './application/routes/departamento.routes.js';
import departamentosPublicRoutes from './application/routes/departamentos.public.routes.js';
import projetoRoutes from './application/routes/projeto.routes.js';
import relatorioRoutes from './application/routes/relatorio.routes.js';
import { metricsMiddleware } from './infrastructure/http/middleware/metricsMiddleware.js';
import { errorHandler } from './application/middleware/errorHandler';


dotenv.config();

const app = express();

// const { metricsMiddleware } = require(
//   "./infrastructure/http/middleware/metricsMiddleware"
// );

app.use(metricsMiddleware);
app.set('trust proxy', 1);

// =====================================================
// MIDDLEWARES GLOBAIS (Devem vir antes das rotas!)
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

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================
// ROTAS DE AUTENTICAÃ‡ÃƒO / FUNCIONÃRIOS
// =====================================================

app.use('/api', router);

// =====================================================
// DEPARTAMENTOS
// =====================================================

// ROTA PÃšBLICA (NÃ£o exige token)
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
// RELATÃ“RIOS
// =====================================================

app.use('/api/relatorios', relatorioRoutes);
app.use('/api/v1/relatorios', relatorioRoutes);

// =====================================================
// HEALTH CHECK
// =====================================================

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: "SGF estÃ¡ a funcionar"
  });
});

// =====================================================
// ERROR HANDLER (Deve ficar sempre NO FIM de todas as rotas)
// =====================================================

app.use(errorHandler);

// =====================================================
// SERVER
// =====================================================
app.use(metricsMiddleware);

app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});



const PORT = process.env.PORT || 4003;

const server = app.listen(PORT, () => {
  console.log(`APP listening on port: ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`API: http://localhost:${PORT}/api`);
});


server.timeout = 120000;

export { app };
