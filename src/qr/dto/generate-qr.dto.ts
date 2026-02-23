import { IsNumber, Max, Min } from 'class-validator';

export class GenerateQrDto {
  @IsNumber()
  @Min(1)
  @Max(1000)
  count: number;
}
