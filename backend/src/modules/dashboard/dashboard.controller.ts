import {
  Controller,
  Get,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { DashboardService, type DashboardMetricsDto } from './dashboard.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import {
  OptionalJwtAuthGuard,
  type JwtPayloadUser,
} from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(OptionalJwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('metrics')
  async getMetrics(
    @Query() query: DashboardQueryDto,
    @CurrentUser() user?: JwtPayloadUser,
  ): Promise<DashboardMetricsDto> {
    const scope = query.scope ?? 'global';
    if (scope === 'personal' && !user?.sub) {
      throw new UnauthorizedException(
        'Se requiere una sesión activa para consultar métricas personales.',
      );
    }

    return this.dashboardService.getMetrics({
      scope,
      userId: user?.sub,
      includeDemo: query.includeDemo === 'true',
    });
  }
}
