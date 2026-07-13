import { IsString, MinLength } from 'class-validator';

export class WebhookRouteParamsDto {
  @IsString()
  @MinLength(2)
  provider!: string;
}
