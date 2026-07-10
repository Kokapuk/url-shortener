import { Injectable } from '@nestjs/common';
import { Link, Prisma } from '../prisma/generated/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LinksService {
  constructor(private prisma: PrismaService) {}

  findUnique(
    linkWhereUniqueInput: Prisma.LinkWhereUniqueInput,
  ): Promise<Link | null> {
    return this.prisma.link.findUnique({ where: linkWhereUniqueInput });
  }

  findMany(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.LinkWhereUniqueInput;
    where?: Prisma.LinkWhereInput;
    orderBy?: Prisma.LinkOrderByWithRelationInput;
  }): Promise<Link[]> {
    return this.prisma.link.findMany(params);
  }

  findManyWithTotal(params: {
    skip?: number;
    take?: number;
    where?: Prisma.LinkWhereInput;
    orderBy?: Prisma.LinkOrderByWithRelationInput;
  }): Promise<[Link[], number]> {
    const { where, ...findManyParams } = params;

    return this.prisma.$transaction([
      this.prisma.link.findMany({
        ...findManyParams,
        where,
      }),
      this.prisma.link.count({ where }),
    ]);
  }

  create(data: Prisma.LinkCreateInput): Promise<Link> {
    return this.prisma.link.create({ data });
  }

  update(params: {
    where: Prisma.LinkWhereUniqueInput;
    data: Prisma.LinkUpdateInput;
  }): Promise<Link> {
    return this.prisma.link.update(params);
  }

  updateMany(params: {
    where: Prisma.LinkWhereUniqueInput;
    data: Prisma.LinkUpdateInput;
  }): Promise<Prisma.BatchPayload> {
    return this.prisma.link.updateMany(params);
  }

  delete(where: Prisma.LinkWhereUniqueInput): Promise<Link> {
    return this.prisma.link.delete({ where });
  }
}
