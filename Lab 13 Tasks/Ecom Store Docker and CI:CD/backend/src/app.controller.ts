import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';

@Controller('pipeline')
export class AppController {
  @Public()
  @Get('info')
  getPipelineInfo() {
    return {
      name: "hasbeejay's Marketplace — NestJS Request Pipeline",
      stages: [
        { order: 1, type: 'Middleware', name: 'RequestLoggerMiddleware', scope: 'All routes (*)' },
        { order: 2, type: 'Guard', name: 'AuthGuard', scope: 'Global (APP_GUARD, respects @Public())' },
        { order: 3, type: 'Interceptor (Pre)', name: 'TransformLoggingInterceptor', scope: 'Global (APP_INTERCEPTOR)' },
        { order: 4, type: 'Pipe', name: 'ValidationPipe + ParsePositiveIntPipe + TrimStringPipe', scope: 'Global & Route params' },
        { order: 5, type: 'Controller & Service', name: 'Products / Reviews / Auth / Cart / Orders', scope: 'Route handlers' },
        { order: 6, type: 'Interceptor (Post)', name: 'TransformLoggingInterceptor', scope: 'Wraps response & adds X-Response-Time' },
        { order: 7, type: 'Exception Filter', name: 'AllExceptionsFilter', scope: 'Global (APP_FILTER)' },
      ],
    };
  }
}
