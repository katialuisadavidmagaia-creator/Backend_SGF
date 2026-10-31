"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricsMiddleware = metricsMiddleware;
const metrics_1 = require("../../monitoring/metrics");
function metricsMiddleware(req, res, next) {
    const endTimer = metrics_1.httpRequestDuration.startTimer();
    res.on("finish", () => {
        const labels = {
            method: req.method,
            route: req.route?.path ?? req.path,
            status: String(res.statusCode),
        };
        endTimer(labels);
        metrics_1.httpRequestsTotal.inc(labels);
    });
    next();
}
