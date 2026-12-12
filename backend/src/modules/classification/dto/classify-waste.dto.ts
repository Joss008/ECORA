import { IsIn, IsOptional, IsString } from 'class-validator';
import type {
  DemoScenario,
  SupportedLocale,
} from '../ports/vision-classifier.port';

export class ClassifyWasteDto {
  @IsOptional()
  @IsIn(['es', 'en'])
  locale?: SupportedLocale = 'es';

  @IsOptional()
  @IsString()
  @IsIn([
    'pet_bottle',
    'aluminum_can',
    'alkaline_battery',
    'greasy_cardboard',
    'blurry_uncertain',
  ])
  demoScenario?: DemoScenario;
}
