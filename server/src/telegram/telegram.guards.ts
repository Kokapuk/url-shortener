import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class WebhookGuard implements CanActivate {
  constructor() {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const secret = request.headers['x-telegram-bot-api-secret-token'] as
      string | undefined;

    if (!secret || secret !== process.env.TELEGRAM_BOT_WEBHOOK_SECRET) {
      throw new UnauthorizedException();
    }

    return true;
  }
}
