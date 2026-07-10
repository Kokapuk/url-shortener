import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { Link } from '../prisma/generated/client';
import { PaginatableResponse } from '../types/response';
import { CreateLinkDto, GetLinksParamsDto, UpdateLinkDto } from './links.dtos';
import { LinksService } from './links.service';
import { AnonymousLink, LinkVisitedEvent } from './links.types';

@Controller('links')
export class LinksController {
  constructor(
    private readonly linksService: LinksService,
    private eventEmitter: EventEmitter2,
  ) {}

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/')
  async create(
    @Body() createLinkDto: CreateLinkDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const existing = await this.linksService.findUnique({
      slug: createLinkDto.slug,
    });
    if (existing) {
      throw new ConflictException('Slug is already taken');
    }

    return this.linksService.create({
      ...createLinkDto,
      owner: { connect: { id: user.sub } },
    });
  }

  @ApiQuery({ name: 'skip', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/')
  async get(
    @CurrentUser() user: JwtPayload,
    @Query() { limit, skip }: GetLinksParamsDto,
  ): Promise<PaginatableResponse<Link>> {
    const [data, total] = await this.linksService.findManyWithTotal({
      take: limit,
      skip,
      where: { ownerId: user.sub },
      orderBy: { createdAt: 'desc' },
    });

    return { data, total };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(OptionalAuthGuard)
  @Get('/:slug')
  async getBySlug(
    @CurrentUser() user: JwtPayload | undefined,
    @Param('slug') slug: string,
    @Req() req: Request,
  ): Promise<AnonymousLink> {
    const link = await this.linksService.findUnique({ slug });
    if (!link) {
      throw new NotFoundException();
    }

    const wasRequestedByOwner = user?.sub === link.ownerId;
    if (wasRequestedByOwner) {
      return link;
    }

    if (
      !link.isActive ||
      (link.expiresAt && link.expiresAt.getTime() < Date.now())
    ) {
      throw new NotFoundException();
    }

    if (link.visitsLimit !== null) {
      const { count } = await this.linksService.updateMany({
        where: { id: link.id, visitsLimit: { gt: 0 } },
        data: { visitsLimit: { decrement: 1 } },
      });
      if (count === 0) {
        throw new NotFoundException();
      }
    }

    this.emitLinkVisitedEvent(link.id, req);

    return { slug: link.slug, url: link.url };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Patch('/:id')
  update(
    @Param('id') id: string,
    @Body() updateLinkDto: UpdateLinkDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.linksService.update({
      where: {
        id,
        ownerId: user.sub,
      },
      data: updateLinkDto,
    });
  }

  private emitLinkVisitedEvent(linkId: string, req: Request) {
    const event: LinkVisitedEvent = {
      linkId,
      ipAddress: req.ip?.toString(),
      userAgent: req.get('user-agent'),
      referrer: req.get('referer'),
      language: req.get('accept-language'),
    };

    this.eventEmitter.emit('link.visited', event);
  }
}
