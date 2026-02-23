import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    if (!user.role) {
      throw new ForbiddenException('User role not defined');
    }
    const hasRole = requiredRoles.some((role) => {
      return user.role === role;
    });
    if (!hasRole) {
      throw new ForbiddenException(
        `The roles required for this process are: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
