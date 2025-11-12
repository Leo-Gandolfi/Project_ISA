import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { PrismaService } from 'src/database/prisma.service';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { CustomHttpError } from '../../common/utils/custom-http-error';
import { ErrorCodes } from '../dtos/error-codes.enum';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  @Inject() private readonly prisma: PrismaService;
  @Inject() private readonly jwtService: JwtService;

  constructor(
    private reflector: Reflector
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) throw new UnauthorizedException();

    const payload = await this.verifyTokenOrThrow(token);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.id }
    })

    if (!user) {
      console.warn(`[AuthGuard] Usuário não encontrado: ${payload.id}`);
      throw new UnauthorizedException('Usuário não existe no banco');
    }

    if (user.token_version !== payload.userVersion) {
      console.warn(`[AuthGuard] Token desatualizado para user ${user.id}`);
      throw new CustomHttpError(
        'Token desatualizado. Faça login novamente.',
        ErrorCodes.TOKEN_OUTDATED,
        HttpStatus.UNAUTHORIZED
      );
    }

    const currentUser: CurrentUser = {
      id: user.id,
      sso_id: user.sso_id,
      userVersion: payload.userVersion,
      roles: payload.roles
    };

    request['user'] = currentUser;
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const auth = request.headers.authorization;
    if (!auth) return undefined;
    const [type, token] = auth.split(' ');
    return type === 'Bearer' ? token : undefined;
  }

  private async verifyTokenOrThrow(token: string): Promise<CurrentUser> {
    try {
      return await this.jwtService.verifyAsync<CurrentUser>(token, {
        secret: process.env.SECRET_KEY_APPLICATION,
      });
    } catch (error: unknown) {
      if (error instanceof TokenExpiredError) {
        throw new CustomHttpError(
          'Token expirado. Faça login novamente.',
          ErrorCodes.TOKEN_OUTDATED,
          HttpStatus.UNAUTHORIZED,
        );
      }
      if (error instanceof JsonWebTokenError) {
        throw new CustomHttpError(
          'Token inválido.',
          ErrorCodes.TOKEN_INVALID,
          HttpStatus.UNAUTHORIZED,
        );
      }
      throw new UnauthorizedException();
    }
  }

}
