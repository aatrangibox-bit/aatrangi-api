import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

const vendorSelect = {
  id: true,
  name: true,
  tagline: true,
  city: true,
  story: true,
  since: true,
  image: true,
  specialties: true
} as const;

@Injectable()
export class VendorsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.vendor.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } }
    });
  }

  findById(id: string) {
    return this.prisma.vendor.findUnique({
      where: { id },
      select: vendorSelect
    });
  }
}
