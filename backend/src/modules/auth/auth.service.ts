import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { UsersService, type SanitizedUser } from '../users/users.service';
import {
  hashPassword,
  verifyPassword,
} from '../../common/utils/password.util';
import type { LoginDto, RegisterDto } from './dto/auth.dto';
import type { User } from '@prisma/client';

export interface AuthResponse {
  accessToken: string;
  user: SanitizedUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private async issueSession(user: User): Promise<AuthResponse> {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      isGuest: user.isGuest,
    });
    return {
      accessToken,
      user: this.usersService.sanitize(user),
    };
  }

  async createGuestSession(): Promise<AuthResponse> {
    const guest = await this.usersService.createGuest();
    return this.issueSession(guest);
  }

  async register(
    dto: RegisterDto,
    currentUserId?: string,
  ): Promise<AuthResponse> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const existingEmail = await this.usersService.findRawByEmail(
      normalizedEmail,
    );

    if (existingEmail) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con este correo electrónico.',
      );
    }

    const passwordHash = await hashPassword(dto.password);

    if (currentUserId) {
      const current = await this.usersService.findRawById(currentUserId);
      if (current && current.isGuest) {
        const upgraded = await this.prisma.user.update({
          where: { id: current.id },
          data: {
            email: normalizedEmail,
            passwordHash,
            displayName: dto.displayName?.trim() || 'Usuario Ecora',
            isGuest: false,
          },
        });
        return this.issueSession(upgraded);
      }
    }

    const created = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        displayName: dto.displayName?.trim() || 'Usuario Ecora',
        isGuest: false,
        preferredLocale: 'es',
      },
    });

    return this.issueSession(created);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findRawByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const matches = await verifyPassword(dto.password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    return this.issueSession(user);
  }
}
