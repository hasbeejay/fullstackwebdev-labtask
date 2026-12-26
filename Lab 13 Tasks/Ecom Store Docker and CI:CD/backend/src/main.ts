import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response, NextFunction } from 'express';
import { join } from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.PUBLIC_DEMO === 'true') {
    app.use((_req: Request, res: Response, next: NextFunction) => {
      res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-ancestors 'none'; object-src 'none'",
      });
      next();
    });
    app.use('/healthz', (_req: Request, res: Response) => res.send('ok'));
    app.useStaticAssets(join(__dirname, '..', 'public'), {
      setHeaders(res, path) {
        res.setHeader('Cache-Control', path.includes('/assets/')
          ? 'public, max-age=31536000, immutable' : 'no-cache');
      },
    });
  }
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: true,
    exposedHeaders: ['X-Request-Id', 'X-Response-Time'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
