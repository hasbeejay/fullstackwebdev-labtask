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
const roles_guard_1 = require("./common/guards/roles.guard");
const products_controller_1 = require("./products/products.controller");
const products_service_1 = require("./products/products.service");
const cart_controller_1 = require("./cart/cart.controller");
const cart_service_1 = require("./cart/cart.service");
const orders_controller_1 = require("./orders/orders.controller");
const orders_service_1 = require("./orders/orders.service");
const auth_controller_1 = require("./auth/auth.controller");
const auth_service_1 = require("./auth/auth.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        controllers: [products_controller_1.ProductsController, cart_controller_1.CartController, orders_controller_1.OrdersController, auth_controller_1.AuthController],
        providers: [products_service_1.ProductsService, cart_service_1.CartService, orders_service_1.OrdersService, auth_service_1.AuthService, {
                provide: 'APP_GUARD',
                useClass: roles_guard_1.RolesGuard,
            }],
        imports: [],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map