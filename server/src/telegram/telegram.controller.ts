import {
  Body,
  Controller,
  Delete,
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
  @Post('/setup-webhook')
  async setupWebhook() {
    await this.telegramService.setupWebhook();
  }

  @UseGuards(WebhookGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/webhook')
  async webhook(@Body() body: Update) {
    await this.telegramService.handleUpdate(body);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/code')
  getCode(@CurrentUser() user: JwtPayload) {
    return this.telegramService.getCode(user.sub);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Delete('/disconnect')
  disconnect(@CurrentUser() user: JwtPayload) {
    return this.telegramService.disconnect(user.sub);
  }
}
