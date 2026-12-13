import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

const withKeeper = {
  vendor: { select: { id: true, name: true, city: true, tagline: true } }
} satisfies Prisma.ProductInclude;

@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(
    where: Prisma.ProductWhereInput | undefined,
    orderBy: Prisma.ProductOrderByWithRelationInput,
    skip?: number,
    take?: number
  ) {
    return this.prisma.product.findMany({
      where,
      orderBy,
      include: withKeeper,
      ...(skip != null ? { skip } : {}),
      ...(take != null ? { take } : {})
    });
  }

  count(where?: Prisma.ProductWhereInput) {
    return this.prisma.product.count({ where });
  }

  findById(id: string) {
    return this.prisma.product.findUnique({ where: { id }, include: withKeeper });
  }

  findAllExcept(id: string) {
    return this.prisma.product.findMany({ where: { id: { not: id } }, include: withKeeper });
  }

  findByVendor(vendorId: string, exceptId?: string) {
    return this.prisma.product.findMany({
      where: { vendorId, ...(exceptId ? { id: { not: exceptId } } : {}) },
      include: withKeeper,
      orderBy: { rating: "desc" }
    });
  }

  incrementSold(id: string, qty: number) {
    return this.prisma.product.update({
      where: { id },
      data: { sold: { increment: qty } }
    });
  }
}
