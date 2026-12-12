import { IsIn, IsOptional, IsString } from 'class-validator';

export class DashboardQueryDto {
  @IsOptional()
  @IsIn(['global', 'personal'])
  scope?: 'global' | 'personal' = 'global';

  @IsOptional()
  @IsString()
  includeDemo?: string = 'false';
}
