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
import type { Update } from 'telegraf/types';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { WebhookGuard } from './telegram.guards';
import { TelegramService } from './telegram.service';

@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @UseGuards(WebhookGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/webhook')
  async webhook(@Body() body: Update) {
    await this.telegramService.handleUpdate(body);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/code')
  connect(@CurrentUser() user: JwtPayload) {
    return this.telegramService.getCode(user.sub);
  }
}
