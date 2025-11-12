import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { CustomHttpError } from '../../common/utils/custom-http-error';
import { ErrorCodes } from '../dtos/error-codes.enum';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: string[]) => {
  return (target: any, key?: string, descriptor?: any) => {
    Reflect.defineMetadata(ROLES_KEY, roles, descriptor.value);
    return descriptor;
  };
};

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: CurrentUser = request.user;

    if (!user) {
      throw new UnauthorizedException('Usuário não autenticado');
    }

    const tokenRoles = user.roles || [];

    const hasRequiredRole = requiredRoles.some((r) => tokenRoles.includes(r));

    if (!hasRequiredRole) {
      console.warn(`[RoleGuard] Usuário ${user.sso_id} não possui role necessária:`, {
        userRoles: tokenRoles,
        requiredRoles
      });

      throw new CustomHttpError(
        'Acesso negado: Você não possui a role para realizar esta ação.',
        ErrorCodes.INSUFFICIENT_ROLE,
        HttpStatus.FORBIDDEN
      );
    }

    return true;
  }
}
