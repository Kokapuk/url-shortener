import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SignUpDto {
  @ApiProperty()
  @MaxLength(24)
  @MinLength(3)
  @Matches(/^[a-zA-Z0-9_-]*$/, {
    message: 'Must only contain a-z, A-Z, 0-9, _, and -',
  })
  @Transform(({ value }) => (value as string).trim())
  @IsString()
  username: string;

  @ApiProperty()
  @MaxLength(64)
  @MinLength(6)
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class SignInDto extends SignUpDto {}

export class RefreshDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}
