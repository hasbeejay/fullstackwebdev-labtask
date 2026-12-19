import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { PipelineRequest } from '../middleware/request-logger.middleware';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<PipelineRequest>();
    const authHeader = req.header('authorization') ?? '';
    const userIdHeader = req.header('x-user-id');

    if (authHeader.startsWith('Bearer demo-')) {
      const parsed = Number(authHeader.replace('Bearer demo-', '').trim());
      if (Number.isInteger(parsed) && parsed > 0) {
        req.userId = parsed;
        return true;
      }
    }

    if (userIdHeader) {
      const parsed = Number(userIdHeader);
      if (Number.isInteger(parsed) && parsed > 0) {
        req.userId = parsed;
        return true;
      }
    }

    throw new UnauthorizedException(
      'Authentication required. Provide Authorization: Bearer demo-<userId> or x-user-id header.',
    );
  }
}
