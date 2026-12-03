import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

export interface PipelineRequest extends Request {
  requestId?: string;
  startTime?: number;
  userId?: number;
}

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  use(req: PipelineRequest, res: Response, next: NextFunction): void {
    const incomingId = req.header('x-request-id');
    const requestId = incomingId || `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    req.requestId = requestId;
    req.startTime = Date.now();
    res.setHeader('X-Request-Id', requestId);
    console.log(`[Middleware] -> ${req.method} ${req.originalUrl} (id=${requestId})`);
    next();
  }
}
