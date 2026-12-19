import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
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
export declare class TransformLoggingInterceptor<T> implements NestInterceptor<T, ApiEnvelope<T>> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiEnvelope<T>>;
}
