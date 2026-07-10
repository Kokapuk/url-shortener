import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class GetVisitsParamsDto {
  @Min(1)
  @IsInt()
  @Type(() => Number)
  limit: number;

  @Min(0)
  @IsInt()
  @Type(() => Number)
  skip: number;
}
