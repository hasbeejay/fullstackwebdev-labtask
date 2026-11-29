import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Simple role‑based guard placeholder.
 * It reads the `Roles` metadata (if any) and currently allows all requests.
 * Replace the stub logic with real RBAC checks when needed.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Retrieve required roles (if any) – not used yet
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    // TODO: implement role validation logic
    // For now, simply allow the request to pass through.
    return true;
  }
}
