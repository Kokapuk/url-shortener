import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { GetLinksParamsDto } from '../links/links.dtos';
import { Visit } from '../prisma/generated/client';
import { PaginatableResponse } from '../types/response';
import { VisitsService } from './visits.service';

@Controller('links/:slug/visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @ApiQuery({ name: 'skip', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/')
  async get(
    @CurrentUser() user: JwtPayload,
    @Param('slug') slug: string,
    @Query() { limit, skip }: GetLinksParamsDto,
  ): Promise<PaginatableResponse<Visit>> {
    const [data, total] = await this.visitsService.findManyWithTotal({
      take: limit,
      skip,
      where: { link: { slug, ownerId: user.sub } },
      orderBy: { visitedAt: 'desc' },
    });

    return { data, total };
  }
}
