import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { waitUntil } from '@vercel/functions';
import { Link } from '../prisma/generated/client';
import { LinkWhereInput } from '../prisma/generated/models';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatableResponse } from '../types/response';
import { CreateLinkDto, GetLinksParamsDto, UpdateLinkDto } from './links.dtos';
import { LinkVisitedEvent } from './links.types';

@Injectable()
export class LinksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(userId: string, createLinkDto: CreateLinkDto) {
    const existing = await this.prisma.link.findUnique({
      where: { slug: createLinkDto.slug },
    });
    if (existing) {
      throw new ConflictException('Slug is already taken');
    }

    return this.prisma.link.create({
      data: {
        ...createLinkDto,
        owner: { connect: { id: userId } },
      },
    });
  }

  async findManyByOwner(
    ownerId: string,
    { limit, skip }: GetLinksParamsDto,
  ): Promise<PaginatableResponse<Link>> {
    const where: LinkWhereInput = { ownerId };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.link.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.link.count({ where }),
    ]);

    return { data, total };
  }

  async resolveBySlug(
    slug: string,
    ownerId: string | undefined,
    visitedEvent: Omit<LinkVisitedEvent, 'link'>,
  ) {
    const link = await this.prisma.link.findUnique({ where: { slug } });
    if (!link) {
      throw new NotFoundException();
    }

    const wasRequestedByOwner = ownerId === link.ownerId;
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
      const { count } = await this.prisma.link.updateMany({
        where: { id: link.id, visitsLimit: { gt: 0 } },
        data: { visitsLimit: { decrement: 1 } },
      });
      if (count === 0) {
        throw new NotFoundException();
      }
    }

    waitUntil(
      this.eventEmitter.emitAsync('link.visited', {
        link,
        ...visitedEvent,
      }),
    );

    return { slug: link.slug, url: link.url };
  }

  update(linkId: string, ownerId: string, updateLinkDto: UpdateLinkDto) {
    return this.prisma.link.update({
      where: { id: linkId, ownerId },
      data: updateLinkDto,
    });
  }

  delete(linkId: string, ownerId: string) {
    return this.prisma.link.delete({ where: { id: linkId, ownerId } });
  }
}
