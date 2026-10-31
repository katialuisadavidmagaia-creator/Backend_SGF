
import { Request, Response, NextFunction } from "express";
import {
  httpRequestDuration,
  httpRequestsTotal,
} from "../../monitoring/metrics";

export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const endTimer = httpRequestDuration.startTimer();

  res.on("finish", () => {
    const labels = {
      method: req.method,
      route: req.route?.path ?? req.path,
      status: String(res.statusCode),
    };

    endTimer(labels);
    httpRequestsTotal.inc(labels);
  });

  next();
}
