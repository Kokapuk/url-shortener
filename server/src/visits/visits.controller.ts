import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { Visit } from '../prisma/generated/client';
import { PaginatableResponse } from '../types/response';
import { GetVisitsParamsDto } from './visits.dtos';
import { VisitsService } from './visits.service';

@Controller('links/:slug/visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @ApiQuery({ name: 'skip', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/')
  get(
    @Param('slug') slug: string,
    @CurrentUser() user: JwtPayload,
    @Query() params: GetVisitsParamsDto,
  ): Promise<PaginatableResponse<Visit>> {
    return this.visitsService.findManyByLinkSlug(slug, user.sub, params);
  }
}
