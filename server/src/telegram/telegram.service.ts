import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Redis } from '@upstash/redis';
import { Telegraf } from 'telegraf';
import { Update } from 'telegraf/types';
import type { LinkVisitedEvent } from '../links/links.types';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS } from '../redis/redis.module';
import { TelegramConnectError } from './telegram.errors';

@Injectable()
export class TelegramService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramService.name);
  private readonly bot: Telegraf;

  constructor(
    private readonly prisma: PrismaService,

    @Inject(REDIS)
    private readonly redis: Redis,
  ) {
    this.bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN as string);
    this.registerHandlers();
  }

  async handleUpdate(update: Update) {
    await this.bot.handleUpdate(update);
  }

  async getCode(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { telegramAccount: true },
    });
    if (!user) {
      throw new NotFoundException();
    }
    if (user.telegramAccount !== null) {
      throw new ConflictException(
        'This account has already connected telegram',
      );
    }

    const codeTtlSeconds = 300;
    const newCode = crypto.randomUUID();
    const existingCode = await this.redis.set(
      `telegram-connect:${userId}`,
      newCode,
      { ex: codeTtlSeconds, nx: true, get: true },
    );

    if (existingCode) {
      const remainingCodeTtlSeconds = await this.redis.ttl(
        `telegram-connect:${userId}`,
      );

      return {
        code: existingCode,
        expiresAt: new Date(
          Date.now() + remainingCodeTtlSeconds * 1000,
        ).toISOString(),
      };
    }

    return {
      code: newCode,
      expiresAt: new Date(Date.now() + codeTtlSeconds * 1000).toISOString(),
    };
  }

  disconnect(ownerId: string) {
    return this.prisma.telegramAccount.delete({ where: { ownerId } });
  }

  private async connect(
    username: string,
    code: string,
    telegramUserId: number,
    telegramUsername: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { username } });

    if (!user) {
      throw new TelegramConnectError('User with that name does not exist');
    }

    const etalonCode = await this.redis.get<string>(
      `telegram-connect:${user.id}`,
    );

    if (etalonCode !== code) {
      throw new TelegramConnectError('Code is invalid or it has expired');
    }

    const isTelegramUserIdTaken =
      !!(await this.prisma.telegramAccount.findUnique({
        where: { userId: telegramUserId },
      }));
    if (isTelegramUserIdTaken) {
      throw new TelegramConnectError('Telegram account is already connected');
    }

    await this.prisma.telegramAccount.create({
      data: {
        owner: { connect: { id: user.id } },
        userId: telegramUserId,
        username: telegramUsername,
      },
    });

    await this.redis.del(`telegram-connect:${user.id}`);
  }

  private registerHandlers() {
    this.bot.start(async (ctx) => {
      if (ctx.chat.type !== 'private') {
        return;
      }

      const [username, code] = ctx.payload.split(' ');

      if (!username || !code) {
        await ctx.reply('Required format: `/start {username} {code}`', {
          parse_mode: 'MarkdownV2',
        });
        return;
      }

      await ctx.reply('Checking...');

      try {
        await this.connect(
          username,
          code,
          ctx.chat.id,
          ctx.chat.username ?? '',
        );
        await ctx.reply('Successfully connected');
      } catch (err) {
        if (err instanceof TelegramConnectError) {
          await ctx.reply(err.message);
          return;
        }

        this.logger.error(err);
      }
    });
  }

  async onModuleInit() {
    if (process.env.NODE_ENV !== 'development') {
      await this.bot.telegram.setWebhook(
        `${process.env.API_URL}/telegram/webhook`,
        {
          secret_token: process.env.TELEGRAM_BOT_WEBHOOK_SECRET,
          drop_pending_updates: true,
        },
      );
      this.logger.log('Webhook configured');
    }
  }

  async onModuleDestroy() {
    if (process.env.NODE_ENV !== 'development') {
      await this.bot.telegram.deleteWebhook();
      this.logger.log('Deleted webhook');
    }
  }

  @OnEvent('link.visited')
  private async handleLinkVisitedEvent({ link, ...payload }: LinkVisitedEvent) {
    const telegramAccount = await this.prisma.telegramAccount.findUnique({
      where: { ownerId: link.ownerId },
    });
    if (!telegramAccount) {
      return;
    }

    const fields = Object.entries(payload)
      .map(([key, value]) => `${key}: \`${value}\``)
      .join('\n');

    await this.bot.telegram.sendMessage(
      telegramAccount.userId.toString(),
      `Link visited: ${process.env.APP_URL}/links/${link.slug}\n${fields}`,
      { parse_mode: 'MarkdownV2' },
    );
  }
}
