import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

export interface JwtPayloadUser {
  sub: string;
  isGuest: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayloadUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException('Se requiere un token de sesión válido.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayloadUser>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
      request.user = {
        sub: payload.sub,
        isGuest: Boolean(payload.isGuest),
      };
      return true;
    } catch {
      throw new UnauthorizedException(
        'La sesión ha expirado o el token no es válido.',
      );
    }
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request);

    if (!token) {
      return true;
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayloadUser>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
      request.user = {
        sub: payload.sub,
        isGuest: Boolean(payload.isGuest),
      };
    } catch {
      // Optional guard leaves request.user undefined if invalid
    }

    return true;
  }
}

function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.authorization;
  if (!authHeader) return null;
  const [scheme, token] = authHeader.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}
