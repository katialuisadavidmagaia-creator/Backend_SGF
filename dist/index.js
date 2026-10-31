"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const metrics_1 = require("./infrastructure/monitoring/metrics");
const api_js_1 = __importDefault(require("./application/routes/api.js"));
const departamento_routes_js_1 = __importDefault(require("./application/routes/departamento.routes.js"));
const departamentos_public_routes_js_1 = __importDefault(require("./application/routes/departamentos.public.routes.js"));
const projeto_routes_js_1 = __importDefault(require("./application/routes/projeto.routes.js"));
const relatorio_routes_js_1 = __importDefault(require("./application/routes/relatorio.routes.js"));
const metricsMiddleware_js_1 = require("./infrastructure/http/middleware/metricsMiddleware.js");
const errorHandler_1 = require("./application/middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
// const { metricsMiddleware } = require(
//   "./infrastructure/http/middleware/metricsMiddleware"
// );
app.use(metricsMiddleware_js_1.metricsMiddleware);
app.set('trust proxy', 1);
// =====================================================
// MIDDLEWARES GLOBAIS (Devem vir antes das rotas!)
// =====================================================
app.use((0, cors_1.default)({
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
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// =====================================================
// ROTAS DE AUTENTICAÃ‡ÃƒO / FUNCIONÃRIOS
// =====================================================
app.use('/api', api_js_1.default);
// =====================================================
// DEPARTAMENTOS
// =====================================================
// ROTA PÃšBLICA (NÃ£o exige token)
app.use('/api/departamentos/publicos', departamentos_public_routes_js_1.default);
// ROTAS PROTEGIDAS
app.use('/api/departamentos', departamento_routes_js_1.default);
// =====================================================
// PROJETOS
// =====================================================
app.use('/api/projetos', projeto_routes_js_1.default);
// =====================================================
// RELATÃ“RIOS
// =====================================================
app.use('/api/relatorios', relatorio_routes_js_1.default);
app.use('/api/v1/relatorios', relatorio_routes_js_1.default);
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
app.use(errorHandler_1.errorHandler);
// =====================================================
// SERVER
// =====================================================
app.use(metricsMiddleware_js_1.metricsMiddleware);
app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", metrics_1.register.contentType);
    res.end(await metrics_1.register.metrics());
});
const PORT = process.env.PORT || 4003;
const server = app.listen(PORT, () => {
    console.log(`APP listening on port: ${PORT}`);
    console.log(`Health: http://localhost:${PORT}/health`);
    console.log(`API: http://localhost:${PORT}/api`);
});
server.timeout = 120000;
