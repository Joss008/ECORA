import { Controller, Get, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UsersService, type SanitizedUser } from './users.service';
import {
  JwtAuthGuard,
  type JwtPayloadUser,
} from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(
    @CurrentUser() user?: JwtPayloadUser,
  ): Promise<SanitizedUser> {
    if (!user?.sub) {
      throw new UnauthorizedException('Sesión no válida.');
    }
    return this.usersService.findByIdOrThrow(user.sub);
  }
}
