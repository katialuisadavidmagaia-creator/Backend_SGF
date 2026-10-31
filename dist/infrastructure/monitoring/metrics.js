"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpRequestsTotal = exports.httpRequestDuration = exports.register = void 0;
const prom_client_1 = __importDefault(require("prom-client"));
exports.register = new prom_client_1.default.Registry();
prom_client_1.default.collectDefaultMetrics({
    register: exports.register,
});
exports.httpRequestDuration = new prom_client_1.default.Histogram({
    name: "http_request_duration_seconds",
    help: "Duração dos pedidos HTTP em segundos",
    labelNames: ["method", "route", "status"],
    registers: [exports.register],
});
exports.httpRequestsTotal = new prom_client_1.default.Counter({
    name: "node_http_requests_total",
    help: "Número total de pedidos HTTP",
    labelNames: ["method", "route", "status"],
    registers: [exports.register],
});
