
import client from "prom-client";

export const register = new client.Registry();

client.collectDefaultMetrics({
  register,
});

export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duração dos pedidos HTTP em segundos",
  labelNames: ["method", "route", "status"],
  registers: [register],
});

export const httpRequestsTotal = new client.Counter({
  name: "node_http_requests_total",
  help: "Número total de pedidos HTTP",
  labelNames: ["method", "route", "status"],
  registers: [register],
});
