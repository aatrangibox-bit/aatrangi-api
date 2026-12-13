import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(name: string, email: string, message: string) {
    return this.prisma.contactMessage.create({ data: { name, email, message } });
  }
}
