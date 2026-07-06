import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotIn,
  IsNumber,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Trim } from '../utils/transformer-decorators';

export const RESERVED_SLUGS = ['links', 'sign-in', 'sign-up'];

export class CreateLinkDto {
  @ApiProperty()
  @IsNotIn(RESERVED_SLUGS, { message: 'Slug is reserved' })
  @MaxLength(24)
  @MinLength(3)
  @Matches(/^[a-zA-Z0-9_-]*$/, {
    message: 'Must only contain a-z, A-Z, 0-9, _, and -',
  })
  @Trim()
  @IsString()
  slug: string;

  @ApiProperty()
  @IsUrl()
  @Trim()
  @IsString()
  url: string;

  @ApiProperty()
  @IsBoolean()
  isActive: boolean;
}

export class UpdateLinkDto extends PartialType(CreateLinkDto) {}

export class GetLinksParamsDto {
  @Min(1)
  @IsNumber()
  @Type(() => Number)
  limit: number;

  @Min(0)
  @IsNumber()
  @Type(() => Number)
  skip: number;
}
