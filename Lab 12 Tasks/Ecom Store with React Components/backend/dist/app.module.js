"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const auth_controller_1 = require("./auth/auth.controller");
const auth_service_1 = require("./auth/auth.service");
const user_entity_1 = require("./auth/user.entity");
const cart_controller_1 = require("./cart/cart.controller");
const cart_item_entity_1 = require("./cart/cart-item.entity");
const cart_service_1 = require("./cart/cart.service");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const auth_guard_1 = require("./common/guards/auth.guard");
const transform_logging_interceptor_1 = require("./common/interceptors/transform-logging.interceptor");
const request_logger_middleware_1 = require("./common/middleware/request-logger.middleware");
const seed_service_1 = require("./database/seed.service");
const order_entity_1 = require("./orders/order.entity");
const order_item_entity_1 = require("./orders/order-item.entity");
const orders_controller_1 = require("./orders/orders.controller");
const orders_service_1 = require("./orders/orders.service");
const product_entity_1 = require("./products/product.entity");
const products_controller_1 = require("./products/products.controller");
const products_service_1 = require("./products/products.service");
const review_entity_1 = require("./reviews/review.entity");
const reviews_controller_1 = require("./reviews/reviews.controller");
const reviews_service_1 = require("./reviews/reviews.service");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(request_logger_middleware_1.RequestLoggerMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const logging = config.get('DB_LOGGING') === 'true'
                        ? ['query', 'error']
                        : ['error'];
                    return {
                        type: 'postgres',
                        host: config.get('DB_HOST', 'localhost'),
                        port: Number(config.get('DB_PORT', '5432')),
                        username: config.get('DB_USER', 'postgres'),
                        password: config.get('DB_PASSWORD', 'postgres'),
                        database: config.get('DB_NAME', 'ecom_store'),
                        autoLoadEntities: true,
                        synchronize: config.get('DB_SYNC', 'true') === 'true',
                        logging,
                    };
                },
            }),
            typeorm_1.TypeOrmModule.forFeature([
                product_entity_1.Product,
                review_entity_1.Review,
                user_entity_1.User,
                cart_item_entity_1.CartItem,
                order_entity_1.Order,
                order_item_entity_1.OrderItem,
            ]),
        ],
        controllers: [
            app_controller_1.AppController,
            products_controller_1.ProductsController,
            reviews_controller_1.ReviewsController,
            cart_controller_1.CartController,
            orders_controller_1.OrdersController,
            auth_controller_1.AuthController,
        ],
        providers: [
            products_service_1.ProductsService,
            reviews_service_1.ReviewsService,
            cart_service_1.CartService,
            orders_service_1.OrdersService,
            auth_service_1.AuthService,
            seed_service_1.SeedService,
            { provide: core_1.APP_GUARD, useClass: auth_guard_1.AuthGuard },
            { provide: core_1.APP_INTERCEPTOR, useClass: transform_logging_interceptor_1.TransformLoggingInterceptor },
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.AllExceptionsFilter },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map