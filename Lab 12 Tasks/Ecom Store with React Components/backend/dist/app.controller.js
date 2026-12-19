"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const public_decorator_1 = require("./common/decorators/public.decorator");
let AppController = class AppController {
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
};
exports.AppController = AppController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('info'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "getPipelineInfo", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)('pipeline')
], AppController);
//# sourceMappingURL=app.controller.js.map