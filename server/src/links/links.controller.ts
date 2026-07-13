import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser } from '../auth/auth.decorators';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guards';
import type { JwtPayload } from '../auth/auth.types';
import { Link } from '../prisma/generated/client';
import { PaginatableResponse } from '../types/response';
import { CreateLinkDto, GetLinksParamsDto, UpdateLinkDto } from './links.dtos';
import { LinksService } from './links.service';

@Controller('links')
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/')
  create(
    @CurrentUser() user: JwtPayload,
    @Body() createLinkDto: CreateLinkDto,
  ) {
    return this.linksService.create(user.sub, createLinkDto);
  }

  @ApiQuery({ name: 'skip', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Get('/')
  get(
    @CurrentUser() user: JwtPayload,
    @Query() params: GetLinksParamsDto,
  ): Promise<PaginatableResponse<Link>> {
    return this.linksService.findManyByOwner(user.sub, params);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(OptionalAuthGuard)
  @Get('/:slug')
  getBySlug(
    @CurrentUser() user: JwtPayload | undefined,
    @Param('slug') slug: string,
    @Req() req: Request,
  ) {
    return this.linksService.resolveBySlug(slug, user?.sub, {
      ipAddress: req.get('x-client-ip'),
      userAgent: req.get('user-agent'),
      referrer: req.get('referer'),
      language: req.get('accept-language'),
    });
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Patch('/:id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() updateLinkDto: UpdateLinkDto,
  ) {
    return this.linksService.update(id, user.sub, updateLinkDto);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @Delete('/:id')
  delete(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.linksService.delete(id, user.sub);
  }
}
