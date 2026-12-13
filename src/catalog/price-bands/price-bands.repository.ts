import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class PriceBandsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.priceBand.findMany({ orderBy: { sortOrder: "asc" } });
  }
}
