import { NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
export interface PipelineRequest extends Request {
    requestId?: string;
    startTime?: number;
    userId?: number;
}
export declare class RequestLoggerMiddleware implements NestMiddleware {
    use(req: PipelineRequest, res: Response, next: NextFunction): void;
}
