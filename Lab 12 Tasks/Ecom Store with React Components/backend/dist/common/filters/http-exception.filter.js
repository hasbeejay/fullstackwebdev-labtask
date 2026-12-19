"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
let AllExceptionsFilter = class AllExceptionsFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const req = ctx.getRequest();
        const res = ctx.getResponse();
        const isHttp = exception instanceof common_1.HttpException;
        const statusCode = isHttp ? exception.getStatus() : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        const rawResponse = isHttp ? exception.getResponse() : 'Internal server error';
        let message = 'Unexpected error';
        let error = common_1.HttpStatus[statusCode] ?? 'Error';
        if (typeof rawResponse === 'string') {
            message = rawResponse;
        }
        else if (typeof rawResponse === 'object' && rawResponse !== null) {
            const body = rawResponse;
            message = body.message ?? message;
            error = body.error ?? error;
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
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
//# sourceMappingURL=http-exception.filter.js.map