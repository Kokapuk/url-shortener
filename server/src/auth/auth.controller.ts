import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { minutes, seconds, Throttle } from '@nestjs/throttler';
import { CurrentUser } from './auth.decorators';
import { RefreshDto, SignInDto, SignUpDto } from './auth.dtos';
import { AuthGuard } from './auth.guards';
import { AuthService } from './auth.service';
import type { JwtPayload } from './auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({
    default: { ttl: seconds(60), limit: 5, blockDuration: minutes(5) },
  })
  @HttpCode(HttpStatus.OK)
  @Post('/sign-up')
  signUp(@Body() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @Throttle({
    default: { ttl: seconds(60), limit: 5, blockDuration: minutes(5) },
  })
  @HttpCode(HttpStatus.OK)
  @Post('/sign-in')
  signIn(@Body() signInDto: SignInDto) {
    return this.authService.signIn(signInDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('/refresh')
  refresh(@Body() refreshDto: RefreshDto) {
    return this.authService.refresh(refreshDto);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/sign-out')
  signOut(@CurrentUser() user: JwtPayload) {
    return this.authService.signOut(user.sub);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/self')
  getSelf(@CurrentUser() user: JwtPayload) {
    return this.authService.getSelf(user.sub);
  }
}
