import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { PipelineRequest } from '../middleware/request-logger.middleware';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<PipelineRequest>();
    const res = ctx.getResponse<Response>();

    const isHttp = exception instanceof HttpException;
    const statusCode = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const rawResponse = isHttp ? exception.getResponse() : 'Internal server error';

    let message: string | string[] = 'Unexpected error';
    let error = HttpStatus[statusCode] ?? 'Error';

    if (typeof rawResponse === 'string') {
      message = rawResponse;
    } else if (typeof rawResponse === 'object' && rawResponse !== null) {
      const body = rawResponse as Record<string, unknown>;
      message = (body.message as string | string[]) ?? message;
      error = (body.error as string) ?? error;
    }

    const durationMs = req.startTime ? Date.now() - req.startTime : 0;
    console.error(`[ExceptionFilter] ${req.method} ${req.originalUrl} -> ${statusCode}:`, message);

    res.status(statusCode).json({
      success: false,
      statusCode,
      error,
      message,
      meta: {
        requestId: req.requestId ?? 'unknown',
        path: req.originalUrl,
        method: req.method,
        durationMs,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
