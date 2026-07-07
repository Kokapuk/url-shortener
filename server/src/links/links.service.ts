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
    return this.prisma.link.findMany(params);
  }

  async create(data: Prisma.LinkCreateInput): Promise<Link> {
    return this.prisma.link.create({ data });
  }

  async update(params: {
    where: Prisma.LinkWhereUniqueInput;
    data: Prisma.LinkUpdateInput;
  }): Promise<Link> {
    return this.prisma.link.update(params);
  }

  async updateMany(params: {
    where: Prisma.LinkWhereUniqueInput;
    data: Prisma.LinkUpdateInput;
  }): Promise<Prisma.BatchPayload> {
    return this.prisma.link.updateMany(params);
  }

  async delete(where: Prisma.LinkWhereUniqueInput): Promise<Link> {
    return this.prisma.link.delete({ where });
  }
}
