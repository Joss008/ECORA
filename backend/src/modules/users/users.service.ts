import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { User } from '@prisma/client';

export interface SanitizedUser {
  id: string;
  email: string | null;
  displayName: string | null;
  isGuest: boolean;
  preferredLocale: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  sanitize(user: User): SanitizedUser {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      isGuest: user.isGuest,
      preferredLocale: user.preferredLocale,
      createdAt: user.createdAt,
    };
  }

  async findByIdOrThrow(id: string): Promise<SanitizedUser> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    return this.sanitize(user);
  }

  async findRawById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findRawByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async createGuest(): Promise<User> {
    return this.prisma.user.create({
      data: {
        isGuest: true,
        displayName: 'Visitante Ecora',
        preferredLocale: 'es',
      },
    });
  }
}
