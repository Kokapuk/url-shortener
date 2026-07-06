import { Injectable } from '@nestjs/common';
import { Link, Prisma } from '../prisma/generated/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LinksService {
  constructor(private prisma: PrismaService) {}

  async findUnique(
    linkWhereUniqueInput: Prisma.LinkWhereUniqueInput,
  ): Promise<Link | null> {
    return this.prisma.link.findUnique({ where: linkWhereUniqueInput });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.LinkWhereUniqueInput;
    where?: Prisma.LinkWhereInput;
    orderBy?: Prisma.LinkOrderByWithRelationInput;
  }): Promise<Link[]> {
    const { skip, take, cursor, where, orderBy } = params;
    return this.prisma.link.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }

  async create(data: Prisma.LinkCreateInput): Promise<Link> {
    return this.prisma.link.create({ data });
  }

  async update(params: {
    where: Prisma.LinkWhereUniqueInput;
    data: Prisma.LinkUpdateInput;
  }): Promise<Link> {
    const { where, data } = params;
    return this.prisma.link.update({ data, where });
  }

  async delete(where: Prisma.LinkWhereUniqueInput): Promise<Link> {
    return this.prisma.link.delete({ where });
  }
}
