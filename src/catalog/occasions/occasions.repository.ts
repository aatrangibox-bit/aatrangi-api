import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class OccasionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.occasion.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }]
    });
  }
}
