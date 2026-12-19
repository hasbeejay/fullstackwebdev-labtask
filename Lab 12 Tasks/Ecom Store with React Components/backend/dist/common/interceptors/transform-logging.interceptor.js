"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransformLoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
let TransformLoggingInterceptor = class TransformLoggingInterceptor {
    intercept(context, next) {
        const http = context.switchToHttp();
        const req = http.getRequest();
        const res = http.getResponse();
        const startedAt = req.startTime ?? Date.now();
        return next.handle().pipe((0, rxjs_1.tap)(() => {
            const durationMs = Date.now() - startedAt;
            res.setHeader('X-Response-Time', `${durationMs}ms`);
            console.log(`[Interceptor] <- ${req.method} ${req.originalUrl} (${durationMs}ms)`);
        }), (0, rxjs_1.map)((data) => ({
            success: true,
            data,
            meta: {
                requestId: req.requestId ?? 'unknown',
                path: req.originalUrl,
                method: req.method,
                durationMs: Date.now() - startedAt,
                timestamp: new Date().toISOString(),
            },
        })));
    }
};
exports.TransformLoggingInterceptor = TransformLoggingInterceptor;
exports.TransformLoggingInterceptor = TransformLoggingInterceptor = __decorate([
    (0, common_1.Injectable)()
], TransformLoggingInterceptor);
//# sourceMappingURL=transform-logging.interceptor.js.map