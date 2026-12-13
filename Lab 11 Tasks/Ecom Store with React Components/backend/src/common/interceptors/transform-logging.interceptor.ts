import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Response } from 'express';
import { Observable, map, tap } from 'rxjs';
import { PipelineRequest } from '../middleware/request-logger.middleware';

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta: {
    requestId: string;
    path: string;
    method: string;
    durationMs: number;
    timestamp: string;
  };
}

@Injectable()
export class TransformLoggingInterceptor<T> implements NestInterceptor<T, ApiEnvelope<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiEnvelope<T>> {
    const http = context.switchToHttp();
    const req = http.getRequest<PipelineRequest>();
    const res = http.getResponse<Response>();
    const startedAt = req.startTime ?? Date.now();

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - startedAt;
        res.setHeader('X-Response-Time', `${durationMs}ms`);
        console.log(`[Interceptor] <- ${req.method} ${req.originalUrl} (${durationMs}ms)`);
      }),
      map((data) => ({
        success: true as const,
        data,
        meta: {
          requestId: req.requestId ?? 'unknown',
          path: req.originalUrl,
          method: req.method,
          durationMs: Date.now() - startedAt,
          timestamp: new Date().toISOString(),
        },
      })),
    );
  }
}
