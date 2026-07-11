import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { LinkVisitedEvent } from '../links/links.types';
import { Visit } from '../prisma/generated/client';
import { VisitWhereInput } from '../prisma/generated/models';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatableResponse } from '../types/response';
import { GetVisitsParamsDto } from './visits.dtos';

@Injectable()
export class VisitsService {
  constructor(private readonly prisma: PrismaService) {}

  async findManyByLinkSlug(
    slug: string,
    ownerId: string,
    { limit, skip }: GetVisitsParamsDto,
  ): Promise<PaginatableResponse<Visit>> {
    const where: VisitWhereInput = {
      link: {
        slug,
        ownerId,
      },
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.visit.findMany({
        where,
        take: limit,
        skip,
        orderBy: { visitedAt: 'desc' },
      }),
      this.prisma.visit.count({ where }),
    ]);

    return { data, total };
  }

  @OnEvent('link.visited')
  private async handleLinkVisitedEvent({ link, ...payload }: LinkVisitedEvent) {
    await this.prisma.visit.create({
      data: { link: { connect: { id: link.id } }, ...payload },
    });
  }
}
