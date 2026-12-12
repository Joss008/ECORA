import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService, type AuthResponse } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import {
  OptionalJwtAuthGuard,
  type JwtPayloadUser,
} from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('guest')
  async createGuest(): Promise<AuthResponse> {
    return this.authService.createGuestSession();
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseGuards(OptionalJwtAuthGuard)
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @CurrentUser() currentUser?: JwtPayloadUser,
  ): Promise<AuthResponse> {
    return this.authService.register(dto, currentUser?.sub);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }
}
