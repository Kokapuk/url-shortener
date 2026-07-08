import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { LinkVisitedEvent } from '../links/links.types';
import { Prisma, Visit } from '../prisma/generated/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VisitsService {
  constructor(private prisma: PrismaService) {}

  findUnique(
    visitWhereUniqueInput: Prisma.VisitWhereUniqueInput,
  ): Promise<Visit | null> {
    return this.prisma.visit.findUnique({ where: visitWhereUniqueInput });
  }

  findMany(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.VisitWhereUniqueInput;
    where?: Prisma.VisitWhereInput;
    orderBy?: Prisma.VisitOrderByWithRelationInput;
  }): Promise<Visit[]> {
    return this.prisma.visit.findMany(params);
  }

  create(data: Prisma.VisitCreateInput): Promise<Visit> {
    return this.prisma.visit.create({ data });
  }

  update(params: {
    where: Prisma.VisitWhereUniqueInput;
    data: Prisma.VisitUpdateInput;
  }): Promise<Visit> {
    return this.prisma.visit.update(params);
  }

  updateMany(params: {
    where: Prisma.VisitWhereUniqueInput;
    data: Prisma.VisitUpdateInput;
  }): Promise<Prisma.BatchPayload> {
    return this.prisma.visit.updateMany(params);
  }

  delete(where: Prisma.VisitWhereUniqueInput): Promise<Visit> {
    return this.prisma.visit.delete({ where });
  }

  @OnEvent('link.visited')
  private async handleLinkVisitedEvent({
    linkId,
    ...payload
  }: LinkVisitedEvent) {
    await this.create({
      link: { connect: { id: linkId } },
      ...payload,
    });
  }
}
