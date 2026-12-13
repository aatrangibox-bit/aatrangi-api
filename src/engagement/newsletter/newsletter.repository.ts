import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class NewsletterRepository {
  constructor(private readonly prisma: PrismaService) {}

  upsertEmail(email: string) {
    return this.prisma.subscriber.upsert({
      where: { email },
      update: {},
      create: { email }
    });
  }
}
