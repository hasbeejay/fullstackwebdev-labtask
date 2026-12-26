import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { LogLevel } from 'typeorm';
import { AppController } from './app.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { User } from './auth/user.entity';
import { CartController } from './cart/cart.controller';
import { CartItem } from './cart/cart-item.entity';
import { CartService } from './cart/cart.service';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { AuthGuard } from './common/guards/auth.guard';
import { TransformLoggingInterceptor } from './common/interceptors/transform-logging.interceptor';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { SeedService } from './database/seed.service';
import { HealthController } from './health.controller';
import { Order } from './orders/order.entity';
import { OrderItem } from './orders/order-item.entity';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { Product } from './products/product.entity';
import { ProductsController } from './products/products.controller';
import { ProductsService } from './products/products.service';
import { Review } from './reviews/review.entity';
import { ReviewsController } from './reviews/reviews.controller';
import { ReviewsService } from './reviews/reviews.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logging: LogLevel[] =
          config.get<string>('DB_LOGGING') === 'true'
            ? ['query', 'error']
            : ['error'];

        return {
          type: 'postgres' as const,
          ...(config.get<string>('DATABASE_URL') ? { url: config.get<string>('DATABASE_URL') } : {
            host: config.get<string>('DB_HOST', 'localhost'),
            port: Number(config.get<string>('DB_PORT', '5432')),
            username: config.get<string>('DB_USER', 'postgres'),
            password: config.get<string>('DB_PASSWORD', 'postgres'),
            database: config.get<string>('DB_NAME', 'ecom_store'),
          }),
          autoLoadEntities: true,
          synchronize: config.get<string>('DB_SYNC', 'true') === 'true',
          logging,
        };
      },
    }),
    TypeOrmModule.forFeature([
      Product,
      Review,
      User,
      CartItem,
      Order,
      OrderItem,
    ]),
  ],
  controllers: [
    AppController,
    ProductsController,
    ReviewsController,
    CartController,
    OrdersController,
    AuthController,
    HealthController,
  ],
  providers: [
    ProductsService,
    ReviewsService,
    CartService,
    OrdersService,
    AuthService,
    SeedService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: TransformLoggingInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
