import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { HistoryService, type PaginatedHistoryDto } from './history.service';
import { HistoryQueryDto } from './dto/history-query.dto';
import {
  JwtAuthGuard,
  type JwtPayloadUser,
} from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { ClassificationResponseDto } from '../../common/mappers/classification.mapper';

@UseGuards(JwtAuthGuard)
@Controller('history')
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get()
  async list(
    @Query() query: HistoryQueryDto,
    @CurrentUser() user?: JwtPayloadUser,
  ): Promise<PaginatedHistoryDto> {
    if (!user?.sub) {
      throw new UnauthorizedException('Sesión no válida.');
    }
    return this.historyService.listForUser(user.sub, query);
  }

  @Get(':id')
  async getOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user?: JwtPayloadUser,
  ): Promise<ClassificationResponseDto> {
    if (!user?.sub) {
      throw new UnauthorizedException('Sesión no válida.');
    }
    return this.historyService.getByIdForUser(user.sub, id);
  }
}
