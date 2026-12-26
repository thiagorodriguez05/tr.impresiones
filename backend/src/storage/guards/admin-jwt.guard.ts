
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

interface AdminPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class AdminJwtGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const token = request.cookies?.access_token;

    if (!token) {
      throw new UnauthorizedException('Debés iniciar sesión');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AdminPayload>(token);

      if (payload.role !== 'admin') {
        throw new UnauthorizedException('No tenés permisos de administrador');
      }

      return true;
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }
  }
}
