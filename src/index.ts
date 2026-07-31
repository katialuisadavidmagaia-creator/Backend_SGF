import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import router from './application/routes/api';
import departamentoRoutes from './application/routes/departamento.routes';
import projetoRoutes from './application/routes/projeto.routes';
import relatorioRoutes from './application/routes/relatorio.routes';

import { errorHandler } from './application/middleware/errorHandler';

dotenv.config();

const app = express();


// CORS
app.use(
  cors({
    origin: '*',
    methods: [
      'GET',
      'POST',
      'PUT',
      'DELETE',
      'PATCH'
    ],
    allowedHeaders: [
      'Content-Type',
      'Authorization'
    ],
  })
);


app.set('trust proxy', 1);


// Middlewares
app.use(express.json());


// Routes

// Auth + Funcionarios routes
app.use('/api', router);


// Other modules
app.use('/api/departamentos', departamentoRoutes);
app.use('/api/projetos', projetoRoutes);
app.use('/api/relatorios', relatorioRoutes);


// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
  });
});


// Error handler (must be last)
app.use(errorHandler);



const PORT = process.env.PORT || 4003;


const server = app.listen(PORT, () => {
  console.log(`APP listening on port: ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`API: http://localhost:${PORT}/api`);
});


server.timeout = 120000;


export { app };