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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { CreateLinkDto, GetLinksParamsDto, UpdateLinkDto } from './links.dtos';
import { LinksService } from './links.service';

@Controller('links')
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/')
  async create(
    @Body() { slug, url, isActive }: CreateLinkDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const existing = await this.linksService.findUnique({ slug });
    if (existing) {
      throw new ConflictException('Slug is already taken');
    }

    return this.linksService.create({
      slug: slug,
      url,
      isActive,
      owner: { connect: { id: user.sub } },
    });
  }

  @ApiQuery({ name: 'skip', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/')
  get(
    @CurrentUser() user: JwtPayload,
    @Query() { limit, skip }: GetLinksParamsDto,
  ) {
    return this.linksService.findMany({
      take: limit,
      skip,
      where: { ownerId: user.sub },
      orderBy: { createdAt: 'desc' },
    });
  }

  @ApiBearerAuth('access-token')
  @UseGuards(OptionalAuthGuard)
  @Get('/:slug')
  async getBySlug(
    @CurrentUser() user: JwtPayload | undefined,
    @Param('slug') slug: string,
  ) {
    const link = await this.linksService.findUnique({
      slug,
    });

    if (!link) {
      throw new NotFoundException();
    }

    const wasRequestedByOwner = user?.sub === link.ownerId;

    if (wasRequestedByOwner) {
      return link;
    }

    if (!link.isActive) {
      throw new NotFoundException();
    }

    const { id, ownerId, createdAt, ...anonymousLink } = link;

    return anonymousLink;
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Patch('/:id')
  update(
    @Param('id') id: string,
    @Body() { slug, url, isActive }: UpdateLinkDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.linksService.update({
      where: {
        id,
        ownerId: user.sub,
      },
      data: {
        slug,
        url,
        isActive,
      },
    });
  }
}
