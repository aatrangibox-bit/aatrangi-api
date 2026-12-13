import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class GiftPersonsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.giftPerson.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }]
    });
  }
}
